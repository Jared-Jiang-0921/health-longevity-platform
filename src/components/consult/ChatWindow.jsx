import { useEffect, useMemo, useRef, useState } from 'react'
import MessageBubble from './MessageBubble'
import { streamConsultChat, fetchConsultSession, submitConsultFeedback, submitConsultEvalAudit, transcribeConsultAudio, fetchCheckedPrimaries } from '../../lib/consultApi'
import { emptyConsultLitFlags, loadConsultLitFlags, saveConsultLitFlags } from '../../lib/consultLitFlags'
import { fetchConsultProfile } from '../../lib/consultProfile'
import { questionRequestsPersonalProfile } from '../../../lib/consultProfileGate.js'
import { fetchConsultSources, findConsultUrls, partitionConsultLinks, consultLinkMessage } from '../../lib/consultLinks'
import { stripBibliographySection, parseFollowups, normalizeFollowups, restoreStoredFollowups } from '../../lib/consultText'
import { mergeCheckedPrimaries, presentProfessionalAnswer, presentProfessionalAnswerResolved, professionalConsultNotices, professionalAnswerView } from '../../lib/consultCitationAudit'
import { showProfessionalCiteCheck } from '../../lib/consultCiteCheck'
import { isCrisisConsultMessage, recordConsultAudit, recordConsultFeedback } from '../../lib/consultEvalRecord'
import {
  blobToBase64,
  canAddAttachment,
  consultTransportErrorMessage,
  fileToAttachment,
  imageFilesFromClipboard,
  withinTransportLimit,
  micSupported,
  pickRecorderMime,
  recorderMediaType,
  stopMediaStream,
  toApiAttachments,
} from '../../lib/consultAttachments'

function litItem(p, fallbackKind) {
  const kind = p.kind || fallbackKind
  const pmid = p.pmid || p.PMID
  const publicationTypes = p.publicationTypes || p.publicationType || p.pubtype || p.pubType || p.articleType || p.pubtypes || ''
  return {
    title: p.title || kind,
    pmid,
    doi: p.doi || p.DOI || '',
    url: p.url || (pmid ? `https://pubmed.ncbi.nlm.nih.gov/${pmid}/` : ''),
    text: [p.journal, p.pubdate].filter(Boolean).join(' · '),
    journal: p.journal,
    pubdate: p.pubdate,
    kind,
    source: p.source || kind,
    publicationTypes,
    evidenceTypeKey: p.evidenceTypeKey || '',
  }
}

function displayStreamError(err, copy, options = {}) {
  if (err?.code === 'QUOTA_EXCEEDED') return copy.quotaExceeded || err.message
  if (err?.code === 'ATTACH_INVALID') return err.message || copy.attachUnsupported || copy.sendFail
  const transport = consultTransportErrorMessage(err, copy, options)
  if (transport) return transport
  if (err?.code === 'NETWORK' || err?.message === 'Failed to fetch' || err?.message === 'Incomplete stream') {
    return copy.networkFail || copy.sendFail
  }
  return err?.message || copy.sendFail
}

function flattenStoredSources(raw) {
  if (!raw) return []
  if (Array.isArray(raw)) return raw
  const list = []
  if (Array.isArray(raw.rag)) {
    for (const s of raw.rag) {
      list.push({
        kind: 'kb',
        title: s.title || s.source || s.book || '',
        source: s.source || '',
        book: s.book || '',
        url: s.url || '',
        text: s.text || '',
        chapter: s.chapter,
        page: s.page,
      })
    }
  }
  if (Array.isArray(raw.evidence)) {
    for (const s of raw.evidence) {
      list.push({
        kind: 'evidence_card',
        title: s.title || '',
        text: s.text || '',
        pmid: s.pmid || '',
        doi: s.doi || '',
        url: s.url || '',
      })
    }
  }
  if (Array.isArray(raw.pubmed)) {
    for (const p of raw.pubmed) list.push(litItem(p, 'pubmed'))
  }
  if (Array.isArray(raw.cochrane)) {
    for (const p of raw.cochrane) list.push(litItem(p, 'cochrane'))
  }
  if (Array.isArray(raw.europepmc)) {
    for (const p of raw.europepmc) list.push(litItem(p, 'europepmc'))
  }
  return list
}

function questionBefore(list, index) {
  for (let i = index - 1; i >= 0; i -= 1) {
    if (list[i]?.role === 'user') return list[i].content || ''
  }
  return ''
}

function randomEvalId() {
  return `e${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}

function auditSignature(messages, index, lang, sessionId) {
  const message = messages[index] || {}
  const sources = Array.isArray(message.sources) ? message.sources : []
  const ids = sources.map((item) => item?.pmid || item?.doi || item?.title || '').join('|')
  return `${sessionId || ''}|${index}|${lang}|${questionBefore(messages, index)}|${message.content || ''}|${ids}`
}

function mapStoredMessage(row) {
  const restored = restoreStoredFollowups(row)
  return {
    id: row.id || '',
    role: row.role,
    content: restored.content,
    sources: row.role === 'assistant' ? flattenStoredSources(row.sources) : [],
    blocked: Boolean(row.blocked),
    crisis: row.reply_kind === 'crisis',
    replyKind: row.reply_kind || '',
    feedbackRating: row.feedback_rating || (row.feedback_reason != null ? 'down' : ''),
    downvoted: row.feedback_reason != null || row.feedback_rating === 'down' || row.feedback_rating === 'up',
    followups: restored.followups,
  }
}

export default function ChatWindow({
  token,
  lang,
  entry,
  initialQuery,
  initialDraft,
  copy,
  profile,
  useHealthProfile = false,
  sessionId: sessionIdProp,
  onSessionChange,
  onSessionTouched,
  onQuota,
  quotaRemaining,
  quotaUnlimited,
  unlimitedUploads = false,
  unlimitedUploadBytes = false,
  onSelectEntry,
  seedMessages = null,
  previewLocked = false,
}) {
  const [messages, setMessages] = useState(() => (Array.isArray(seedMessages) ? seedMessages : []))
  const [input, setInput] = useState('')
  const [sessionId, setSessionId] = useState(sessionIdProp || null)
  const [litSeed] = useState(() => (
    entry === 'professional' ? loadConsultLitFlags(sessionIdProp) : emptyConsultLitFlags()
  ))
  const [usePubmed, setUsePubmed] = useState(litSeed.pubmed)
  const [useCochrane, setUseCochrane] = useState(litSeed.cochrane)
  const [useEuropePmc, setUseEuropePmc] = useState(litSeed.europepmc)
  const [sending, setSending] = useState(false)
  const [loadingHistory, setLoadingHistory] = useState(Boolean(sessionIdProp))
  const [error, setError] = useState('')
  const [attachments, setAttachments] = useState([])
  const [listening, setListening] = useState(false)
  const [attaching, setAttaching] = useState(false)
  const bottomRef = useRef(null)
  const abortRef = useRef(null)
  const skipReloadRef = useRef(false)
  const fileRef = useRef(null)
  const inputRef = useRef(null)
  const draftAppliedRef = useRef(false)
  const sessionRef = useRef(sessionId)
  sessionRef.current = sessionId
  const resolvedRef = useRef(new Map())
  const pendingEvalRef = useRef(new Set())
  const recordedEvalRef = useRef(new Set())
  const citeCheckRef = useRef(false)
  const [auditTick, setAuditTick] = useState(0)
  const recRef = useRef(null)
  const streamRef = useRef(null)
  const chunksRef = useRef([])
  const voiceTimerRef = useRef(0)
  const voiceTickRef = useRef(0)
  const voiceBusyRef = useRef(false)
  const [transcribing, setTranscribing] = useState(false)
  const [listeningLeft, setListeningLeft] = useState(45)
  const [hintOpen, setHintOpen] = useState(false)
  const SPEECH_SECONDS = 45
  const canSpeech = useMemo(() => micSupported(), [])
  const isProfessional = entry === 'professional'
  const [extraPrimaries, setExtraPrimaries] = useState([])
  const checkedPrimaries = useMemo(
    () => mergeCheckedPrimaries(extraPrimaries),
    [extraPrimaries],
  )

  function releaseMic() {
    window.clearTimeout(voiceTimerRef.current)
    window.clearInterval(voiceTickRef.current)
    voiceTickRef.current = 0
    stopMediaStream(streamRef.current)
    streamRef.current = null
    recRef.current = null
  }

  useEffect(() => () => {
    abortRef.current?.abort()
    try { recRef.current?.stop() } catch { /* noop */ }
    window.clearTimeout(voiceTimerRef.current)
    window.clearInterval(voiceTickRef.current)
    stopMediaStream(streamRef.current)
  }, [])

  useEffect(() => {
    if (!isProfessional) {
      setUsePubmed(false)
      setUseCochrane(false)
      setUseEuropePmc(false)
    }
  }, [isProfessional])

  useEffect(() => {
    if (!isProfessional || !sessionId) return
    saveConsultLitFlags(sessionId, {
      pubmed: usePubmed,
      cochrane: useCochrane,
      europepmc: useEuropePmc,
    })
  }, [isProfessional, sessionId, usePubmed, useCochrane, useEuropePmc])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending, loadingHistory])

  useEffect(() => {
    if (!sessionIdProp || !token) {
      setLoadingHistory(false)
      return
    }
    if (skipReloadRef.current) {
      skipReloadRef.current = false
      return
    }
    let cancelled = false
    setLoadingHistory(true)
    setError('')
    fetchConsultSession(token, sessionIdProp)
      .then((data) => {
        if (cancelled) return
        const rows = Array.isArray(data.messages) ? data.messages.map(mapStoredMessage) : []
        let lastUserId = ''
        for (const row of rows) {
          if (row.role === 'user') lastUserId = row.id || ''
          if (isCrisisConsultMessage(row)) row.crisisUserMessageId = lastUserId
        }
        setSessionId(data.session?.id || sessionIdProp)
        setMessages(rows)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || copy.loadFail || copy.sendFail)
      })
      .finally(() => {
        if (!cancelled) setLoadingHistory(false)
      })
    return () => {
      cancelled = true
    }
  }, [sessionIdProp, token])

  function rememberAudit(message, result) {
    const id = message?.evalId
    if (!id || !pendingEvalRef.current.has(id) || recordedEvalRef.current.has(id)) return
    recordedEvalRef.current.add(id)
    pendingEvalRef.current.delete(id)
    recordConsultAudit({
      audit: result?.audit,
      retrievalError: message?.ragError,
    })
    const sid = sessionRef.current || sessionId
    if (token && sid && message?.id) {
      submitConsultEvalAudit(token, {
        sessionId: sid,
        messageId: message.id,
        audit: result?.audit,
        retrievalError: message?.ragError,
      }).catch(() => {})
    }
  }

  useEffect(() => {
    if (!isProfessional || !token) return undefined
    let cancelled = false
    fetchCheckedPrimaries(token)
      .then((data) => {
        if (cancelled) return
        const items = Array.isArray(data?.items) ? data.items : []
        setExtraPrimaries((prev) => (JSON.stringify(prev) === JSON.stringify(items) ? prev : items))
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [isProfessional, token])

  useEffect(() => {
    if (!isProfessional || sending) return undefined
    let cancelled = false
    const jobs = []
    messages.forEach((message, index) => {
      if (message?.role !== 'assistant' || !message.content || isCrisisConsultMessage(message)) return
      const signature = auditSignature(messages, index, lang, sessionId)
      const cached = resolvedRef.current.get(signature)
      if (cached) {
        rememberAudit(message, cached)
        return
      }
      jobs.push({ signature, index, message })
    })
    if (!jobs.length) return undefined
    ;(async () => {
      for (const job of jobs) {
          const input = {
            question: questionBefore(messages, job.index),
            body: job.message.content,
            candidates: job.message.sources || [],
            lang,
            checkedPrimaries,
          }
        let result
        try {
          result = await presentProfessionalAnswerResolved(input)
        } catch {
          result = presentProfessionalAnswer(input)
        }
        if (cancelled) return
        resolvedRef.current.set(job.signature, result)
        rememberAudit(job.message, result)
        setAuditTick((n) => n + 1)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [messages, lang, isProfessional, sending, sessionId, checkedPrimaries])

  async function sendMessage(raw, options = {}) {
    if (previewLocked) return
    const continuing = Boolean(options.crisisContinue && options.crisisUserMessageId)
    const pending = continuing ? [] : attachments
    const text = continuing
      ? ''
      : (String(raw || '').trim() || (pending.length ? (copy.attachDefault || '') : ''))
    if ((!continuing && !text && !pending.length) || sending || attaching || !token || loadingHistory) return
    if (!quotaUnlimited && quotaRemaining === 0) {
      setError(copy.quotaExceeded || copy.sendFail)
      return
    }
    const foundLinks = continuing ? { urls: [], overflow: false } : findConsultUrls(text)
    if (foundLinks.overflow) {
      setError(copy.linkTooMany || copy.linkFail || copy.sendFail)
      return
    }
    let linkSources = []
    let unreadUrls = []
    if (foundLinks.urls.length) {
      setError('')
      setSending(true)
      try {
        const data = await fetchConsultSources(token, { urls: foundLinks.urls, question: text })
        const sources = Array.isArray(data?.sources) ? data.sources : []
        const split = partitionConsultLinks(foundLinks.urls, sources)
        linkSources = split.ok
        unreadUrls = split.unread
      } catch (err) {
        setSending(false)
        setError(consultLinkMessage(err?.code, copy) || copy.linkFail || copy.sendFail)
        return
      }
    }
    setError(unreadUrls.length
      ? unreadUrls.map((url) => `${url} ${copy.linkUnread || copy.linkFail || ''}`.trim()).join('\n')
      : '')
    setSending(true)
    if (!continuing) setMessages((prev) => [...prev, {
      role: 'user',
      content: text,
      attachments: [
        ...pending.map((a) => ({
          kind: a.kind,
          name: a.name,
          preview: a.preview || '',
        })),
        ...linkSources.map((item) => ({
          kind: 'document',
          name: item.title || item.url,
          preview: '',
        })),
      ],
    }])
    setInput('')
    setAttachments([])

    let assistant = ''
    let pendingSources = []
    let sawCrisis = false
    setMessages((prev) => [...prev, { role: 'assistant', content: '', sources: [] }])

    const ac = new AbortController()
    abortRef.current = ac
    let timedOut = false
    const timer = setTimeout(() => {
      timedOut = true
      ac.abort()
    }, 180000)

    const attachProfile = Boolean(useHealthProfile) || questionRequestsPersonalProfile(text)
    let activeProfile = attachProfile ? profile : null
    if (attachProfile && !activeProfile) {
      try {
        const loaded = await fetchConsultProfile(token)
        activeProfile = loaded?.profile || null
      } catch {
        activeProfile = null
      }
    }

    try {
      await streamConsultChat({
        token,
        message: text,
        lang,
        sessionId,
        entry,
        usePubmed: isProfessional && usePubmed,
        useCochrane: isProfessional && useCochrane,
        useEuropePmc: isProfessional && useEuropePmc,
        profile: activeProfile,
        useHealthProfile: attachProfile,
        attachments: toApiAttachments(pending),
        linkSources,
        unreadUrls,
        crisisContinue: continuing,
        crisisMessageId: options.crisisUserMessageId || '',
        signal: ac.signal,
        onMeta: (meta) => {
          if (meta.sessionId) {
            skipReloadRef.current = true
            sessionRef.current = meta.sessionId
            setSessionId(meta.sessionId)
            onSessionChange?.(meta.sessionId)
          }
          const list = []
          if (Array.isArray(meta.sources)) {
            for (const s of meta.sources) {
              list.push({
                kind: s.kind || 'kb',
                title: s.title || s.source || s.book || '',
                source: s.source || s.title || s.book || '',
                book: s.book || '',
                url: s.url || '',
                score: s.score,
                text: s.text || '',
                chapter: s.chapter,
                page: s.page,
              })
            }
          }
          if (Array.isArray(meta.pubmed)) {
            for (const p of meta.pubmed) list.push(litItem(p, 'pubmed'))
          }
          if (Array.isArray(meta.cochrane)) {
            for (const p of meta.cochrane) list.push(litItem(p, 'cochrane'))
          }
          if (Array.isArray(meta.europepmc)) {
            for (const p of meta.europepmc) list.push(litItem(p, 'europepmc'))
          }
          pendingSources = list
          setMessages((prev) => {
            const next = [...prev]
            const last = next[next.length - 1]
            if (last?.role === 'assistant') {
              next[next.length - 1] = {
                ...last,
                ragError: meta.rag?.error || '',
              }
            }
            return next
          })
          if (meta.crisis) {
            sawCrisis = true
            setMessages((prev) => {
              const next = [...prev]
              const last = next[next.length - 1]
              if (last?.role === 'assistant') next[next.length - 1] = { ...last, crisis: true }
              return next
            })
          } else if (meta.blocked && meta.reason) {
            setError(copy.blocked || meta.reason)
          }
        },
        onDelta: (chunk) => {
          assistant += chunk
          const snapshot = stripBibliographySection(assistant)
          setMessages((prev) => {
            const next = [...prev]
            const last = next[next.length - 1]
            if (last?.role === 'assistant') {
              next[next.length - 1] = { ...last, content: snapshot }
            }
            return next
          })
        },
        onDone: (data) => {
          onSessionTouched?.()
          if (data?.quota) onQuota?.(data.quota)
          const crisisDone = data?.stopReason === 'crisis'
          const cleaned = crisisDone ? assistant : stripBibliographySection(assistant)
          const chips = crisisDone
            ? []
            : (Array.isArray(data?.followups) && data.followups.length
              ? normalizeFollowups(data.followups)
              : parseFollowups(assistant))
          assistant = cleaned
          setMessages((prev) => {
            const next = [...prev]
            const last = next[next.length - 1]
            if (last?.role === 'assistant') {
              next[next.length - 1] = {
                ...last,
                content: cleaned,
                sources: crisisDone ? [] : pendingSources,
                id: data?.messageId || last.id,
                followups: chips,
                crisis: crisisDone || last.crisis,
                crisisUserMessageId: data?.userMessageId || last.crisisUserMessageId || '',
              }
            }
            return next
          })
        },
        onError: (err) => {
          setError(displayStreamError(err, copy, { unlimitedUploadBytes }))
          if (err?.quota) onQuota?.(err.quota)
        },
      })
    } catch (err) {
      if (timedOut) {
        setError(copy.timeout || copy.sendFail)
        if (!assistant) {
          setMessages((prev) => {
            const next = [...prev]
            if (next[next.length - 1]?.role === 'assistant' && !next[next.length - 1].content) {
              next.pop()
            }
            return next
          })
        }
      } else if (err?.name === 'AbortError') {
        onSessionTouched?.()
        if (!assistant) {
          setMessages((prev) => {
            const next = [...prev]
            if (next[next.length - 1]?.role === 'assistant' && !next[next.length - 1].content) {
              next.pop()
            }
            return next
          })
        } else if (pendingSources.length) {
          const cleaned = stripBibliographySection(assistant)
          setMessages((prev) => {
            const next = [...prev]
            const last = next[next.length - 1]
            if (last?.role === 'assistant') {
              next[next.length - 1] = { ...last, content: cleaned, sources: pendingSources }
            }
            return next
          })
        }
      } else {
        setError(displayStreamError(err, copy, { unlimitedUploadBytes }))
        if (!assistant) {
          setMessages((prev) => {
            const next = [...prev]
            if (next[next.length - 1]?.role === 'assistant' && !next[next.length - 1].content) {
              next.pop()
            }
            return next
          })
        }
      }
    } finally {
      clearTimeout(timer)
      citeCheckRef.current = Boolean(isProfessional && !sawCrisis && String(assistant || '').trim())
      setSending(false)
      abortRef.current = null
      if (isProfessional) {
        const evalId = randomEvalId()
        setMessages((prev) => {
          const last = prev[prev.length - 1]
          if (last?.role !== 'assistant' || !String(last.content || '').trim() || last.evalId || isCrisisConsultMessage(last)) return prev
          pendingEvalRef.current.add(evalId)
          const next = [...prev]
          next[next.length - 1] = { ...last, evalId }
          return next
        })
      }
    }
  }

  useEffect(() => {
    const text = String(initialDraft || '').trim()
    if (!text || draftAppliedRef.current) return
    draftAppliedRef.current = true
    setInput(text)
    inputRef.current?.focus()
  }, [initialDraft])

  useEffect(() => {
    if (sessionIdProp) return
    const q = String(initialQuery || '').trim()
    if (!q) return
    setInput((prev) => (prev.trim() ? prev : q))
    inputRef.current?.focus()
  }, [initialQuery, sessionIdProp])

  function onSubmit(e) {
    e.preventDefault()
    sendMessage(input)
  }

  function stopGeneration() {
    abortRef.current?.abort()
  }

  async function addAttachmentFiles(files) {
    if (!files.length || sending || attaching) return
    setAttaching(true)
    setError('')
    try {
      const next = [...attachments]
      let limitHit = false
      let transportHit = false
      const unlimitedImages = unlimitedUploads || unlimitedUploadBytes
      const unlimitedPdfs = unlimitedUploads || unlimitedUploadBytes
      for (const file of files) {
        try {
          const produced = await fileToAttachment(file, copy, {
            unlimitedImageBytes: unlimitedUploadBytes,
            unlimitedPdfBytes: unlimitedUploadBytes,
            unlimitedDocBytes: unlimitedUploadBytes,
          })
          const items = Array.isArray(produced) ? produced : [produced]
          for (const item of items) {
            if (!canAddAttachment(next, item, {
              unlimitedImages,
              unlimitedPdfs,
              unlimitedOtherDocs: unlimitedUploadBytes,
            })) {
              limitHit = true
              break
            }
            if (!withinTransportLimit(next, item)) {
              transportHit = true
              break
            }
            next.push(item)
          }
          if (limitHit || transportHit) break
        } catch (err) {
          setError(err?.message || copy.attachUnsupported || copy.sendFail)
          if (next.length > attachments.length) setAttachments(next)
          return
        }
      }
      setAttachments(next)
      if (transportHit) setError(copy.attachTransport || copy.attachTooLarge || '')
      else if (limitHit) setError(copy.attachLimit || '')
    } catch (err) {
      setError(err?.message || copy.attachUnsupported || copy.sendFail)
    } finally {
      setAttaching(false)
    }
  }

  async function onPickFiles(e) {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    await addAttachmentFiles(files)
  }

  function onPasteInput(e) {
    const images = imageFilesFromClipboard(e.clipboardData)
    if (!images.length || sending || attaching || !token || loadingHistory || quotaBlocked) return
    e.preventDefault()
    const text = String(e.clipboardData.getData?.('text/plain') || '')
    if (text) {
      const el = inputRef.current
      if (el && e.target === el) {
        const start = el.selectionStart ?? input.length
        const end = el.selectionEnd ?? input.length
        setInput(`${input.slice(0, start)}${text}${input.slice(end)}`)
      } else {
        setInput((prev) => `${prev}${prev && !/[ \n]$/.test(prev) ? ' ' : ''}${text}`)
      }
    }
    addAttachmentFiles(images)
  }

  function appendTranscript(text) {
    const next = String(text || '').trim()
    if (!next) return
    setInput((prev) => `${prev}${prev && !/[ \n]$/.test(prev) ? ' ' : ''}${next}`)
  }

  function micErrorMessage(err) {
    const name = err?.name || ''
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      return copy.speechDenied || copy.speechFail
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return copy.speechNoMic || copy.speechFail
    }
    if (name === 'NotReadableError' || name === 'AbortError') {
      return copy.speechBusy || copy.speechFail
    }
    return copy.speechFail || copy.sendFail
  }

  async function finishRecording(blob, mime) {
    setListening(false)
    releaseMic()
    if (!blob || blob.size < 1200) {
      voiceBusyRef.current = false
      setError(copy.speechEmpty || copy.speechFail)
      return
    }
    setTranscribing(true)
    setError('')
    try {
      const audio = await blobToBase64(blob)
      const data = await transcribeConsultAudio(token, {
        audio,
        mediaType: recorderMediaType(mime || blob.type),
        lang,
      })
      if (data?.quota) onQuota?.(data.quota)
      if (!String(data?.text || '').trim()) {
        setError(copy.speechEmpty || copy.speechFail)
        return
      }
      appendTranscript(data.text)
    } catch (err) {
      if (err?.code === 'QUOTA_EXCEEDED') {
        onQuota?.(err.quota)
        setError(copy.quotaExceeded || copy.speechFail)
      } else {
        setError(err?.message || copy.speechFail || copy.sendFail)
      }
    } finally {
      setTranscribing(false)
      voiceBusyRef.current = false
    }
  }

  async function toggleVoice() {
    if (previewLocked || sending || attaching || transcribing || !token || voiceBusyRef.current) return
    if (!canSpeech) {
      setError(copy.speechUnsupported || copy.speechFail)
      return
    }
    if (listening) {
      voiceBusyRef.current = true
      window.clearTimeout(voiceTimerRef.current)
      try { recRef.current?.stop() } catch { /* noop */ }
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mime = pickRecorderMime()
      const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream)
      chunksRef.current = []
      streamRef.current = stream
      recRef.current = rec
      rec.ondataavailable = (ev) => {
        if (ev.data && ev.data.size) chunksRef.current.push(ev.data)
      }
      rec.onerror = () => {
        setListening(false)
        releaseMic()
        voiceBusyRef.current = false
        setError(copy.speechFail || copy.sendFail)
      }
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || mime || 'audio/webm' })
        chunksRef.current = []
        finishRecording(blob, rec.mimeType || mime)
      }
      try {
        rec.start(250)
      } catch {
        rec.start()
      }
      setListening(true)
      setListeningLeft(SPEECH_SECONDS)
      setError('')
      const startedAt = Date.now()
      voiceTickRef.current = window.setInterval(() => {
        const left = Math.max(0, SPEECH_SECONDS - Math.round((Date.now() - startedAt) / 1000))
        setListeningLeft(left)
      }, 250)
      voiceTimerRef.current = window.setTimeout(() => {
        try { rec.stop() } catch { /* noop */ }
      }, SPEECH_SECONDS * 1000)
    } catch (err) {
      releaseMic()
      setListening(false)
      setError(micErrorMessage(err))
    }
  }

  async function sendFeedback(messageId, reason, rating) {
    if (!token || !messageId) return
    const sid = sessionRef.current || sessionId
    if (!sid) return
    try {
      await submitConsultFeedback(token, { sessionId: sid, messageId, reason: reason || '', rating })
      if (rating !== 'up') recordConsultFeedback(reason || '')
      setMessages((prev) => prev.map((row) => (
        row.id === messageId ? { ...row, downvoted: true, feedbackRating: rating } : row
      )))
    } catch (err) {
      if (err?.message && /Already reported|ALREADY_REPORTED|409/.test(err.message)) {
        setMessages((prev) => prev.map((row) => (
          row.id === messageId ? { ...row, downvoted: true } : row
        )))
        setError(copy.feedbackExists || copy.downvoteDone)
        return
      }
      setError(err?.message || copy.downvoteFail || copy.sendFail)
    }
  }

  const lastUser = sending && messages.length >= 2 ? messages[messages.length - 2] : null
  const typingText = lastUser?.attachments?.length
    ? (copy.thinkingUpload || copy.thinking)
    : (isProfessional && (usePubmed || useCochrane || useEuropePmc)
      ? (copy.thinkingPubmed || copy.thinking)
      : copy.thinking)
  const uploadTurn = Boolean(sending && lastUser?.attachments?.length)
  const showSteps = attaching || uploadTurn
  const stepCurrent = attaching ? 0 : 1
  const stepLabels = [
    copy.stepUpload || '上传文件',
    copy.stepRead || '识别内容',
    copy.stepAnswer || '检索并回答',
  ]
  const quotaBlocked = !quotaUnlimited && quotaRemaining === 0
  const canSend = !previewLocked && !sending && !attaching && !loadingHistory && Boolean(token)
    && (Boolean(input.trim()) || attachments.length > 0)
    && !quotaBlocked

  return (
    <div className="chat-window">
      <div className="chat-messages" role="log" aria-live="polite">
        {loadingHistory ? (
          <p className="chat-empty">{copy.historyLoading || '…'}</p>
        ) : messages.length === 0 && !sending ? (
          <>
            {String(initialDraft || initialQuery || '').trim() && copy.handoffReady ? (
              <p className="chat-handoff">{copy.handoffReady}</p>
            ) : null}
            <p className="chat-empty">
              {entry === 'tcm'
                ? (copy.emptyTcm || copy.empty)
                : entry === 'professional'
                  ? (copy.emptyProfessional || copy.empty)
                  : (copy.emptyGeneral || copy.empty)}
            </p>
          </>
        ) : null}
        {loadingHistory ? null : messages.map((m, i) => {
          const streaming = sending && i === messages.length - 1
          const crisisReply = isCrisisConsultMessage(m)
          const signature = m.role === 'assistant' && !crisisReply ? auditSignature(messages, i, lang, sessionId) : ''
          const resolved = signature && auditTick >= 0 ? resolvedRef.current.get(signature) : null
          const checking = showProfessionalCiteCheck({
            armed: citeCheckRef.current,
            last: i === messages.length - 1,
            professional: isProfessional && m.role === 'assistant',
            streaming,
            crisis: crisisReply,
            content: m.content,
            resolved,
          })
          // 已知 / 未知只用于专业咨询。自我健康促进和中医不跑这层文献结构。危机求助信息不审计。
          // 刚生成完的这一条先保持原文，等核对结束后再换成已知 / 未知。
          const gated = !checking && m.role === 'assistant' && isProfessional && !streaming && !crisisReply
            ? (resolved || presentProfessionalAnswer({
              question: questionBefore(messages, i),
              body: m.content || '',
              candidates: m.sources || [],
              lang,
              checkedPrimaries,
            }))
            : null
          const view = gated ? professionalAnswerView(gated, { blocked: Boolean(m.blocked), lang }) : null
          const notices = gated
            ? professionalConsultNotices({
              references: gated.sources,
              retrievalError: m.ragError,
              lang,
              body: gated.content,
            })
            : { sourcesEmpty: '', sourcesError: '' }
          return (
          <MessageBubble
            key={`${m.role}-${i}`}
            role={m.role}
            content={view ? view.known : (gated ? gated.content : m.content)}
            checkingLabel={checking ? (copy.checkingCites || '正在核对引用') : ''}
            auditKnownLabel={view?.knownHeading || ''}
            auditUnknownLabel={view?.unknownHeading || ''}
            auditUnknown={view?.unknown || []}
            attachments={m.attachments}
            sources={streaming || checking ? [] : (gated ? gated.sources : (m.sources || []))}
            relatedReading={gated ? gated.relatedReading : []}
            relatedLabel={copy.relatedReading}
            relatedNote={copy.relatedReadingNote}
            sourcesLabel={copy.sources}
            sourcesEmpty={notices.sourcesEmpty}
            sourcesError={notices.sourcesError}
            exportable={m.role === 'assistant' && Boolean(m.content) && !checking && !(sending && i === messages.length - 1)}
            downloadLabel={copy.downloadWord}
            downloadBusy={copy.downloadBusy}
            downloadFail={copy.downloadFail}
            disclaimer={copy.disclaimer}
            docTitle={copy.docTitle}
            docFooter={copy.docFooter}
            sourcesHeading={copy.sources}
            followups={
              m.role === 'assistant' && !(sending && i === messages.length - 1)
                ? (m.followups || [])
                : []
            }
            followupsLabel={copy.followups}
            followupCatLabels={copy.followupCats}
            onFollowup={(q) => sendMessage(q)}
            filePrefix={copy.filePrefix}
            messageId={m.id}
            downvoted={Boolean(m.downvoted)}
            canDownvote={!checking && !crisisReply && m.role === 'assistant' && Boolean(m.id) && Boolean(m.content) && !(sending && i === messages.length - 1)}
            onDownvote={(id, reason) => sendFeedback(id, reason, 'down')}
            onHelpful={(id) => sendFeedback(id, '', 'up')}
            crisis={crisisReply}
            onCrisisContinue={m.crisisUserMessageId ? () => sendMessage('', { crisisContinue: true, crisisUserMessageId: m.crisisUserMessageId }) : undefined}
            crisisContinueLabel={copy.crisisContinue}
            downvoteCopy={{
              helpful: copy.helpful,
              down: copy.downvote,
              done: copy.downvoteDone,
              pick: copy.downvotePick,
              skip: copy.downvoteSkip,
              off_topic: copy.downvoteOffTopic,
              no_source: copy.downvoteNoSource,
              too_long: copy.downvoteTooLong,
              unclear: copy.downvoteUnclear,
              other: copy.downvoteOther,
            }}
          />
          )
        })}
        {sending && !showSteps ? (
          <p className="chat-typing">{typingText}</p>
        ) : null}
        <div ref={bottomRef} />
      </div>

      {error ? <p className="chat-error" role="alert">{error}</p> : null}

      <form className="chat-composer" onSubmit={onSubmit} onPaste={onPasteInput}>
        {copy.sessionModeNote || (entry !== 'tcm' && onSelectEntry) ? (
        <div className="chat-mode-bar" role="group" aria-label={copy.modeLabel || 'mode'}>
          {copy.sessionModeNote ? <p className="chat-mode-session">{copy.sessionModeNote}</p> : null}
          {entry !== 'tcm' && onSelectEntry ? (
            <button
              type="button"
              className="chat-mode-switch-btn"
              onClick={() => onSelectEntry(entry === 'professional' ? 'general' : 'professional')}
            >
              {entry === 'professional'
                ? (copy.composerUseGeneral || '自我健康促进')
                : (copy.composerUseProfessional || '专业健康长寿')}
            </button>
          ) : null}
        </div>
        ) : null}
        {isProfessional ? (
        <div className="chat-toggles">
          <label className={`chat-toggle ${usePubmed ? 'is-on' : ''}`}>
            <input
              type="checkbox"
              checked={usePubmed}
              disabled={sending}
              onChange={(e) => setUsePubmed(e.target.checked)}
              aria-label={[copy.pubmed, copy.pubmedHint].filter(Boolean).join(lang === 'en' ? '. ' : '。') || 'PubMed'}
              title={copy.pubmedHint || ''}
            />
            <span className="chat-toggle-track" aria-hidden="true" />
            <span className="chat-toggle-text">
              <strong>{copy.pubmed || 'PubMed'}</strong>
            </span>
          </label>
          <label className={`chat-toggle ${useCochrane ? 'is-on' : ''}`}>
            <input
              type="checkbox"
              checked={useCochrane}
              disabled={sending}
              onChange={(e) => setUseCochrane(e.target.checked)}
              aria-label={[copy.cochrane, copy.cochraneHint].filter(Boolean).join(lang === 'en' ? '. ' : '。') || 'Cochrane'}
              title={copy.cochraneHint || ''}
            />
            <span className="chat-toggle-track" aria-hidden="true" />
            <span className="chat-toggle-text">
              <strong>{copy.cochrane || 'Cochrane'}</strong>
            </span>
          </label>
          <label className={`chat-toggle ${useEuropePmc ? 'is-on' : ''}`}>
            <input
              type="checkbox"
              checked={useEuropePmc}
              disabled={sending}
              onChange={(e) => setUseEuropePmc(e.target.checked)}
              aria-label={[copy.europepmc, copy.europepmcHint].filter(Boolean).join(lang === 'en' ? '. ' : '。') || 'Europe PMC'}
              title={copy.europepmcHint || ''}
            />
            <span className="chat-toggle-track" aria-hidden="true" />
            <span className="chat-toggle-text">
              <strong>{copy.europepmc || 'Europe PMC'}</strong>
            </span>
          </label>
        </div>
        ) : null}
        <p className="chat-attach-hint" role="status">
          {listening ? (
            <>
              {copy.speechLive || copy.speechListening}
              {' '}
              {typeof copy.speechLeft === 'function' ? copy.speechLeft(listeningLeft) : ''}
            </>
          ) : transcribing ? (
            copy.speechTranscribing || '…'
          ) : quotaBlocked ? (
            copy.quotaExceeded || copy.attachHint
          ) : (
            <>
              {copy.attachHintShort || copy.attachHint}
              {copy.attachHint ? (
                <>
                  {' '}
                  <button
                    type="button"
                    className="chat-hint-toggle"
                    aria-expanded={hintOpen}
                    onClick={() => setHintOpen((open) => !open)}
                  >
                    {hintOpen ? (copy.attachHintHide || '收起') : (copy.attachHintMore || '详细限制')}
                  </button>
                  {hintOpen ? <span className="chat-hint-detail">{copy.attachHint}</span> : null}
                </>
              ) : null}
            </>
          )}
        </p>
        <div className="chat-ask-card">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={copy.placeholder}
            rows={2}
            disabled={sending || (!token && !previewLocked) || loadingHistory || quotaBlocked}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                sendMessage(input)
              }
            }}
          />
          {attaching || attachments.length ? (
            <div className="chat-file-row">
              <div className="chat-file-meta">
                {attachments.length ? attachments.map((a, i) => (
                  <span key={`${a.name}-${i}`} className="chat-file-name">
                    {a.name}
                    <button
                      type="button"
                      onClick={() => setAttachments((prev) => prev.filter((_, j) => j !== i))}
                      disabled={sending || attaching}
                      aria-label={copy.attachRemove || 'remove'}
                    >
                      ×
                    </button>
                  </span>
                )) : (
                  <span className="chat-file-name">{copy.attachBusy || '正在上传文件'}</span>
                )}
                {attaching ? (
                  <span className="chat-file-status">{copy.attachBusy || '正在上传文件'}</span>
                ) : null}
              </div>
              <div className="chat-file-track" aria-hidden="true">
                <span className={attaching ? 'is-busy' : 'is-done'} />
              </div>
            </div>
          ) : null}
          <div className="chat-compose-row">
            <input
              ref={fileRef}
              type="file"
              hidden
              multiple
              accept="image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif,.heic,.heif,.pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
              onChange={onPickFiles}
            />
            <span
              className="chat-tool-btn-wrap"
              title={attaching ? (copy.attachBusy || '正在上传文件') : undefined}
            >
              <button
                type="button"
                className="chat-tool-btn"
                disabled={sending || attaching || !token || loadingHistory || quotaBlocked}
                aria-busy={attaching}
                aria-label={attaching ? (copy.attachBusy || '正在上传文件') : (copy.attach || '上传')}
                onClick={() => fileRef.current?.click()}
              >
                {attaching ? '…' : (copy.attach || '上传')}
              </button>
            </span>
            <button
              type="button"
              className={`chat-tool-btn ${listening ? 'is-on' : ''}`}
              disabled={sending || attaching || transcribing || !token || loadingHistory || quotaBlocked}
              onClick={toggleVoice}
              title={copy.speechHint || copy.speechUnsupported || ''}
              aria-label={copy.speechHint || copy.speech || 'voice'}
            >
              {transcribing
                ? (copy.speechWorking || '…')
                : listening
                  ? (copy.speechStop || '停止')
                  : (copy.speech || '语音')}
            </button>
            {sending ? (
              <button type="button" className="btn-stop" onClick={stopGeneration}>
                {copy.stop || copy.sending}
              </button>
            ) : (
              <button type="submit" className="btn-primary" disabled={!canSend}>
                {copy.send}
              </button>
            )}
          </div>
        </div>
        {showSteps ? (
          <>
            <ol className="chat-steps" aria-label={copy.thinkingUpload || copy.thinking || ''}>
              {stepLabels.map((label, index) => (
                <li key={label} className={index === stepCurrent ? 'is-current' : undefined}>{label}</li>
              ))}
            </ol>
            <p className="chat-step-note">
              {attaching ? (copy.attachBusy || '正在上传文件') : typingText}
            </p>
          </>
        ) : null}
      </form>
    </div>
  )
}
