import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLocale } from '../context/LocaleContext'
import { hasLevelAccess } from '../data/membership'
import { getMembershipLevelLabel } from '../i18n/terms'
import { fetchConsultProfile } from '../lib/consultProfile'
import { takeConstitutionConsultDraft } from '../lib/tcmConstitution/consultDraft'
import { fetchConsultSessions, deleteConsultSession, renameConsultSession, fetchConsultQuota } from '../lib/consultApi'
import ChatWindow from '../components/consult/ChatWindow'
import { consultAttachmentPolicy } from '../lib/consultUploadAllowlist'
import SessionList from '../components/consult/SessionList'
import { sessionsToClear } from '../lib/consultSessionList'
import ModulePageHero from '../components/ModulePageHero'
import './Consult.css'

const DISCLAIMER = {
  zh: '⚠ 本平台提供的健康信息仅供参考，不构成医疗诊断、治疗建议或处方依据。如有健康问题，请及时就诊于执业医疗机构，遵从执业医师的专业判断。',
  en: '⚠ The health information provided on this platform is for reference only and does not constitute medical diagnosis, treatment advice, or prescription guidance. If you have health concerns, please consult a licensed medical professional.',
}

const COPY = {
  zh: {
    title: 'AI 健康咨询',
    back: '返回方案师',
    general: '自我健康促进',
    professional: '专业健康长寿',
    modeHintGeneral: '大众向：生活方式与养生科普。不含药理、免疫学教材、内外科等专科知识，也不检索 PubMed / Cochrane / 欧洲 PMC。',
    modeHintProfessional: '专业向：覆盖基础医学、临床医学、功能医学、长寿学等。可按需检索 PubMed、Cochrane、欧洲 PMC。',
    tcmTitle: 'AI 中医养生保健',
    backTcm: '返回中医治未病',
    modeHintTcm: '只检索本站中医书，按证候方向、病机和方义说明。不使用西医书，也不检索文献库。',
    emptyTcm: '中医养生保健：只依据本站已入库的中医书。可以讨论证候方向和参考方剂，并写清对应证候。未经当场辨证，不能作为用药依据。',
    needLogin: '请先登录后使用咨询。',
    login: '登录',
    authLoading: '正在验证会员身份，请稍候…',
    profileLoading: '正在读取健康问卷与评估摘要。',
    profileOptIn: '结合健康问卷',
    profileOff: '默认不使用健康问卷。打开开关，或在问题里明确要求结合个人情况时才会读取。',
    handoffReady: '已把你在上一页写下的问题填入输入框。请核对后再发送。回答仅供参考，不能替代医生诊断、治疗或处方。',
    handoffPreview: '待核对的问题',
    unavailable: '历史会话暂时无法加载。你仍可以开始新的咨询。',
    retry: '重试',
    modeLabel: '咨询类型',
    composerModeNow: '当前模式',
    composerSourcesOff: '此模式不检索 PubMed、Cochrane、欧洲 PMC。',
    composerSourcesHere: '文献检索在输入框上方，默认关闭，可按需打开。',
    composerTcmSources: '中医咨询不检索 PubMed、Cochrane、欧洲 PMC。',
    composerUseProfessional: '切换到专业健康长寿',
    composerUseGeneral: '切换到自我健康促进',
    sessionGeneralNote: '这条历史属于自我健康促进，所以没有 PubMed、Cochrane、欧洲 PMC 开关。记录类型保持不变。',
    sessionProfessionalNote: '这条历史属于专业健康长寿。文献开关只对这一条记录有效，不会把其它历史改成专业咨询。',
    sessionTcmNote: '这条历史属于中医养生保健，不检索 PubMed、Cochrane、欧洲 PMC。记录类型保持不变。',
    profileAssessLocked: '评估需标准会员',
    upgrade: '升级会员',
    needLevel: (name) => `该咨询类型需要「${name}」及以上会员。`,
    empty: '向助手提问健康与长寿相关问题。回答仅供参考。',
    emptyGeneral: '自我健康促进：检索生活方式、营养、运动、睡眠与大众向长寿科普，不含专科教材与 PubMed 等文献库。',
    emptyProfessional: '专业健康长寿：可检索基础医学、临床医学、功能医学、长寿学等全书，并可按需开启 PubMed / Cochrane / 欧洲 PMC。',
    placeholder: '输入问题，也可上传检查单或点语音录音…',
    send: '发送',
    sending: '发送中…',
    stop: '停止',
    thinking: '正在检索知识库并生成回答…',
    checkingCites: '正在核对引用',
    sendFail: '发送失败，请稍后重试。',
    networkFail: '网络连接中断，请再试一次。',
    timeout: '等待超时，请再试一次。',
    blocked: '该问题已被安全策略拦截。',
    sources: '参考文献',
    relatedReading: '相关阅读',
    relatedReadingNote: '这些条目未被正文引用，未必支撑其中的具体主张。',
    followups: '可以接着问',
    followupCats: {
      western: '西医',
      functional: '功能医学',
      longevity: '长寿医学',
      tcm: '中医药',
      related: '针对本题',
    },
    pubmed: '检索 PubMed',
    pubmedHint: 'NCBI 公开文献。',
    cochrane: '检索 Cochrane',
    cochraneHint: '系统评价（Cochrane Reviews）。',
    europepmc: '检索欧洲 PMC',
    europepmcHint: '开放医学文献（含 MEDLINE/PMC）。Web of Science 需机构订阅，无法直接接入。',
    thinkingPubmed: '正在检索知识库与文献库…',
    profileReady: '已接入你的健康问卷、本站风险评估与衰老评估摘要（若已填写）。',
    profileMissing: '尚未填写健康问卷、风险评估或衰老评估，回答将较通用。填写后可获得更贴合的建议。',
    profileError: '问卷暂时无法读取，本次按通用背景作答。',
    profileFill: '填写问卷',
    profileUpdate: '更新问卷',
    profileRisk: '风险评估',
    profileAging: '衰老评估',
    sessions: '会话',
    newChat: '新建对话',
    sessionsEmpty: '还没有历史会话。',
    sessionsLoading: '正在加载会话…',
    sessionsError: '会话列表暂时无法加载。',
    historyLoading: '正在加载对话…',
    loadFail: '会话加载失败。',
    untitled: '未命名对话',
    clearAll: '清空',
    clearConfirm: (name) => `确定清空「${name}」的会话吗？其它类型的会话会保留。此操作不可恢复。`,
    kindProfessional: '专业',
    kindGeneral: '自我',
    deleteSession: '删除',
    deleteConfirm: '确定删除这条会话吗？此操作不可恢复。',
    renameSession: '重命名',
    renameFail: '重命名失败，请稍后重试。',
    retentionNote: '会话默认保留 90 天；上传的检查单全文不会写入历史。',
    clearing: '清空中…',
    downloadWord: '下载 Word / WPS',
    downloadBusy: '正在生成…',
    downloadFail: '导出失败，请稍后重试。',
    helpful: '有帮助',
    feedbackExists: '这条回答已经反馈过。',
    crisisContinue: '继续普通咨询',
    downvote: '没用',
    downvoteDone: '已记下这条反馈',
    downvotePick: '可选原因：',
    downvoteSkip: '不选原因',
    downvoteOffTopic: '答偏了',
    downvoteNoSource: '没依据',
    downvoteTooLong: '太长',
    downvoteUnclear: '看不懂',
    downvoteOther: '其他',
    downvoteFail: '反馈提交失败，请稍后重试。',
    docFooter: '本文件由长健星图咨询导出，仅供参考，不能替代医生面诊。',
    filePrefix: '健康咨询',
    attach: '上传',
    attachBusy: '正在上传文件',
    stepUpload: '上传文件',
    stepRead: '识别内容',
    stepAnswer: '检索并回答',
    attachHintShort: '可上传或粘贴图片和文件，可粘贴最多 5 个公开链接，可点「语音」说话。',
    attachHintMore: '详细限制',
    attachHintHide: '收起',
    attachHint: '最多 5 张图片（JPG/PNG，iPhone HEIC 需先转格式）；复制的图片可以直接粘贴到输入框。最多 3 个文档（PDF/Word/TXT，每个不超过 5MB）。可粘贴公开网页或 PDF 链接，会先读取正文再提问。扫描版 PDF 会先识别文字，认不清时只附上前几页压缩图。点「语音」录音，再点「停止」结束。资料仅供参考，不能替代医生。',
    attachHintAdmin: '图片和 PDF 不限张数（JPG/PNG，iPhone HEIC 需先转格式）。复制的图片可以直接粘贴到输入框。Word/TXT 仍最多 3 个，每个文档不超过 5MB。可粘贴公开网页或 PDF 链接，会先读取正文。扫描版 PDF 会先识别文字，认不清时只附上前几页压缩图。点「语音」录音转文字。资料仅供参考，不能替代医生。',
    attachHintExempt: '图片、PDF、Word 和 TXT 不限张数、不限单文件大小（图片请用 JPG/PNG/WebP，iPhone HEIC 需先转格式）。复制的图片可以直接粘贴到输入框。贴在 Word 里的图片不会被识别，请另存为 JPG/PNG 再上传。可粘贴公开网页或 PDF 链接，会先读取正文。扫描版 PDF 会先识别文字，认不清时只附上前几页压缩图。单次发送仍受网关 25MB 请求体限制。点「语音」录音转文字。资料仅供参考，不能替代医生。',
    attachDefault: '请结合我上传的资料，给出健康参考建议。',
    attachTooLarge: '文档请控制在 5MB 以内；图片过大请先压缩或换一张更清晰的照片。',
    attachHeic: '这是 iPhone 的 HEIC 格式，目前无法直接识别。请在「设置 → 相机 → 格式」选「兼容性最高」，或用相册导出为 JPG/PNG 后再上传。',
    attachScannedPdf: '这份扫描 PDF 没能识别出可用文字，也没能生成可发送的页面图片。请改用可复制的 PDF，或把关键页拍成 JPG/PNG。',
    attachPdfFail: '这份 PDF 暂时无法解析。请刷新后再试，或改用可复制的 Word，或把报告拍成清晰照片上传。',
    attachEmptyDoc: '文档里没有可读取的文字。',
    attachOldDoc: '旧版 .doc 请另存为 .docx 或 PDF。',
    attachUnsupported: '支持 JPG/PNG/WebP、PDF、Word（.docx）和 TXT。iPhone 照片请不要用 HEIC。',
    attachLimit: '最多 5 张图片和 3 份文档（每份文档不超过 5MB）。',
    attachLimitAdmin: 'Word 和 TXT 仍最多 3 份（每份不超过 5MB）。',
    attachLimitExempt: '单次发送仍受网关 25MB 请求体限制，请分次发送。',
    attachTransport: '单次发送超过网关 25MB 请求体上限，请分次发送。',
    attachImageUnread: '这张图片压缩后仍超过咨询服务能识别的大小，所以没有加入。请换一张较小的 JPG/PNG，或分成几张再传。',
    linkFail: '没有读到这个链接的正文。请改为粘贴文字或上传文件。本次没有把链接当作已阅读的内容。',
    linkUnsafe: '这个链接的地址不被允许（内网、异常端口或带有账号密码）。请换成公开的 https 文章或 PDF，或直接粘贴正文、上传文件。本次没有把链接当作已阅读的内容。',
    linkBlocked: '对方网站拒绝访问。请把正文粘贴到输入框，或下载后上传。本次没有把链接当作已阅读的内容。',
    linkPaywall: '这个页面需要登录或付费，无法读取正文。请改为粘贴文字或上传 PDF。本次没有把链接当作已阅读的内容。',
    linkScanned: '这个 PDF 没有可复制的文字，多半是扫描件。请下载后用咨询里的上传，扫描件会走页面识别。本次没有把链接当作已阅读的内容。',
    linkTooLarge: '这个页面太大，没有读完。请粘贴需要的段落，或上传文件。本次没有把链接当作已阅读的内容。',
    linkTooMany: '一次最多读取 5 个公开链接，请删掉多余网址后再发送。',
    linkUnread: '这次没有读到正文，不会把它当作已阅读的内容。',
    linkBusy: '读取链接过于频繁，请稍后再试。本次没有把链接当作已阅读的内容。',
    attachRemove: '移除',
    speech: '语音',
    speechStop: '停止',
    speechWorking: '转写',
    speechHint: '点「语音」开始录音，再说一遍问题，再点「停止」结束。请允许本站使用麦克风。',
    speechListening: '正在听，再点结束',
    speechLive: '正在听，再点「停止」结束。',
    speechLeft: (seconds) => `还可说 ${seconds} 秒`,
    speechTranscribing: '正在把语音转成文字…',
    speechFail: '语音转写失败，请再试一次或直接打字。',
    speechDenied: '浏览器拦截了麦克风。请点击地址栏左侧小锁，允许本站使用麦克风后刷新再试。',
    speechNoMic: '未检测到麦克风，请检查输入设备后重试。',
    speechBusy: '麦克风正被其他程序占用，请关闭后再试。',
    speechEmpty: '没有听清，请靠近麦克风后短说一句再结束录音。',
    speechUnsupported: '当前浏览器不能录音。请改用最新版 Chrome / Edge，或直接打字。',
    thinkingUpload: '正在识别上传内容并检索知识库…',
    quotaExceeded: '今日咨询额度已用完，将于北京时间 0 点恢复。',
    quotaUnlimited: '今日额度不限',
    quotaLine: (used, limit) => `今日额度 ${used} / ${limit}（北京时间 0 点恢复）`,
    quotaUpgrade: '升级额度',
  },
  en: {
    title: 'AI Health Consult',
    back: 'Back to Coach',
    general: 'Self-care',
    professional: 'Professional',
    modeHintGeneral: 'Public mode: lifestyle and wellness sources only. No specialty textbooks, and no PubMed / Cochrane / Europe PMC.',
    modeHintProfessional: 'Professional mode: basic, clinical, functional, and longevity medicine. Optional PubMed, Cochrane, Europe PMC.',
    tcmTitle: 'AI TCM wellness consult',
    backTcm: 'Back to preventive TCM',
    modeHintTcm: 'Uses only this site’s TCM books, and explains by pattern, mechanism, and formula meaning. Western books and literature databases stay off.',
    emptyTcm: 'TCM wellness: answers stay with the TCM books on this site. Pattern direction and reference formulas are allowed when the matching pattern is stated. Without an in-person assessment, this is not a basis for taking medicine.',
    needLogin: 'Please sign in to use consultation.',
    login: 'Login',
    authLoading: 'Verifying membership…',
    profileLoading: 'Loading your questionnaire and assessment summary.',
    profileOptIn: 'Use my questionnaire',
    profileOff: 'The questionnaire stays off unless you turn this on, or you explicitly ask about your own situation.',
    handoffReady: 'Your question from the previous page is in the box. Review it before sending. Answers are for reference only and do not replace a physician’s diagnosis, treatment, or prescriptions.',
    handoffPreview: 'Question to review',
    unavailable: 'Previous chats could not be loaded. You can still start a new consultation.',
    retry: 'Retry',
    modeLabel: 'Consultation type',
    composerModeNow: 'Current mode',
    composerSourcesOff: 'This mode does not search PubMed, Cochrane, or Europe PMC.',
    composerSourcesHere: 'Literature search sits above the box. It is off until you turn it on.',
    composerTcmSources: 'TCM consult does not search PubMed, Cochrane, or Europe PMC.',
    composerUseProfessional: 'Switch to professional',
    composerUseGeneral: 'Switch to self-care',
    sessionGeneralNote: 'This saved chat is self-care, so PubMed, Cochrane, and Europe PMC stay off. Its type is unchanged.',
    sessionProfessionalNote: 'This saved chat is professional. Literature switches apply only to this record and do not reclassify other chats.',
    sessionTcmNote: 'This saved chat is TCM preventive care and does not search PubMed, Cochrane, or Europe PMC. Its type is unchanged.',
    profileAssessLocked: 'Assessments need Standard',
    upgrade: 'Upgrade',
    needLevel: (name) => `This mode requires ${name} or higher.`,
    empty: 'Ask about health and longevity. Answers are for reference only.',
    emptyGeneral: 'Self-care mode: lifestyle, nutrition, movement, sleep, and popular longevity sources. Specialty textbooks and PubMed/Cochrane/Europe PMC are off.',
    emptyProfessional: 'Professional mode: basic, clinical, functional, and longevity medicine. Optional PubMed / Cochrane / Europe PMC.',
    placeholder: 'Type your question, or tap Voice to record…',
    send: 'Send',
    sending: 'Sending…',
    stop: 'Stop',
    thinking: 'Searching knowledge base and drafting a reply…',
    checkingCites: 'Checking citations',
    sendFail: 'Failed to send. Please try again.',
    networkFail: 'The connection was interrupted. Please try again.',
    timeout: 'Timed out. Please try again.',
    blocked: 'This question was blocked by safety filters.',
    sources: 'Sources',
    relatedReading: 'Further reading',
    relatedReadingNote: 'These items are not cited in the answer and may not support a specific sentence.',
    followups: 'You can ask next',
    followupCats: {
      western: 'Western',
      functional: 'Functional',
      longevity: 'Longevity',
      tcm: 'TCM',
      related: 'On your question',
    },
    pubmed: 'Search PubMed',
    pubmedHint: 'NCBI public literature.',
    cochrane: 'Search Cochrane',
    cochraneHint: 'Systematic reviews (Cochrane Reviews).',
    europepmc: 'Search Europe PMC',
    europepmcHint: 'Open medical literature (MEDLINE/PMC). Web of Science has no public API.',
    thinkingPubmed: 'Searching the knowledge base and literature…',
    profileReady: 'Your questionnaire and any saved website risk or aging-clock summaries are attached.',
    profileMissing: 'No questionnaire, risk, or aging assessments yet — answers will be more generic.',
    profileError: 'Questionnaire could not be loaded; this session will use general context.',
    profileFill: 'Fill questionnaire',
    profileUpdate: 'Update questionnaire',
    profileRisk: 'Risk tools',
    profileAging: 'Aging clocks',
    sessions: 'Chats',
    newChat: 'New chat',
    sessionsEmpty: 'No previous chats yet.',
    sessionsLoading: 'Loading chats…',
    sessionsError: 'Could not load chat list.',
    historyLoading: 'Loading conversation…',
    loadFail: 'Could not load this chat.',
    untitled: 'Untitled chat',
    clearAll: 'Clear',
    clearConfirm: (name) => `Clear “${name}” chats? Other consult types stay. This cannot be undone.`,
    kindProfessional: 'Professional',
    kindGeneral: 'Self-care',
    deleteSession: 'Delete',
    deleteConfirm: 'Delete this chat? This cannot be undone.',
    renameSession: 'Rename',
    renameFail: 'Could not rename this chat. Please try again.',
    retentionNote: 'Chats are kept for 90 days. Uploaded report text is not stored in history.',
    clearing: 'Clearing…',
    downloadWord: 'Download Word / WPS',
    downloadBusy: 'Preparing…',
    downloadFail: 'Export failed. Please try again.',
    helpful: 'Helpful',
    feedbackExists: 'Feedback was already saved for this answer.',
    crisisContinue: 'Continue regular consult',
    downvote: 'Not helpful',
    downvoteDone: 'Feedback saved',
    downvotePick: 'Optional reason:',
    downvoteSkip: 'Skip reason',
    downvoteOffTopic: 'Off topic',
    downvoteNoSource: 'No sources',
    downvoteTooLong: 'Too long',
    downvoteUnclear: 'Unclear',
    downvoteOther: 'Other',
    downvoteFail: 'Could not send feedback. Please try again.',
    docFooter: 'Exported from Changjian Xingtu consult. For reference only; not a substitute for in-person medical care.',
    filePrefix: 'health-consult',
    attach: 'Attach',
    attachBusy: 'Uploading the file',
    stepUpload: 'Upload the file',
    stepRead: 'Read the content',
    stepAnswer: 'Search and answer',
    attachHintShort: 'Upload or paste images and files, paste up to 5 public links, or tap Voice.',
    attachHintMore: 'Limits',
    attachHintHide: 'Hide',
    attachHint: 'Up to 5 images (JPG/PNG; convert iPhone HEIC first). A copied image can be pasted into the box. Up to 3 documents (PDF/Word/TXT, ≤5MB each). You can paste a public article or PDF link; its text is read before the question is sent. Scanned PDFs are read as text first; if that fails, only the first few pages are attached as small images. Tap Voice to record, then tap Stop. For reference only — not medical care.',
    attachHintAdmin: 'No limit on the number of images or PDFs (JPG/PNG; convert iPhone HEIC first). A copied image can be pasted into the box. Word/TXT still up to 3 files, each ≤5MB. Public article and PDF links are read before the question is sent. Scanned PDFs are read as text first; if that fails, only the first few pages are attached as small images. Tap Voice to record, then tap again to transcribe. For reference only — not medical care.',
    attachHintExempt: 'No count or per-file size limit for images, PDFs, Word, or TXT (use JPG/PNG/WebP; convert iPhone HEIC first). A copied image can be pasted into the box. Pictures pasted inside Word are not read; upload them as JPG/PNG. Public article and PDF links are read before the question is sent. Scanned PDFs are read as text first; if that fails, only the first few pages are attached as small images. One send is still capped by the 25MB gateway body limit. Tap Voice to record, then tap again to transcribe. For reference only — not medical care.',
    attachDefault: 'Please review the files I uploaded and give general health guidance.',
    attachTooLarge: 'Keep each document under 5MB; compress large photos before uploading.',
    attachHeic: 'HEIC photos cannot be read here. On iPhone: Settings → Camera → Formats → Most Compatible, or export as JPG/PNG from Photos.',
    attachScannedPdf: 'This scanned PDF could not be read as text, and page images could not be prepared. Use a selectable PDF, or photograph the key pages as JPG/PNG.',
    attachPdfFail: 'This PDF could not be parsed. Refresh and try again, or upload a Word file / clear photos of the report.',
    attachEmptyDoc: 'No readable text was found in this document.',
    attachOldDoc: 'Please re-save .doc files as .docx or PDF.',
    attachUnsupported: 'Supported: JPG/PNG/WebP, PDF, Word (.docx), and TXT. Please convert HEIC photos first.',
    attachLimit: 'Up to 5 images and 3 documents (≤5MB each).',
    attachLimitAdmin: 'Word and TXT are still limited to 3 files (≤5MB each).',
    attachLimitExempt: 'One send is still capped by the 25MB gateway body limit. Send the files in smaller batches.',
    attachTransport: 'This send exceeds the 25MB gateway body limit. Send the files in smaller batches.',
    attachImageUnread: 'This photo is still too large for the consult service to read after compression, so it was not added. Use a smaller JPG/PNG, or split it into several photos.',
    linkFail: 'The link text could not be read. Paste the text or upload the file instead. This link was not treated as read.',
    linkUnsafe: 'That link address is not allowed (private network, unusual port, or embedded password). Use a public https article or PDF, or paste/upload the text. This link was not treated as read.',
    linkBlocked: 'The site refused the request. Paste the text or upload the file. This link was not treated as read.',
    linkPaywall: 'This page requires sign-in or payment, so its text was not read. Paste the text or upload a PDF. This link was not treated as read.',
    linkScanned: 'This PDF has no copyable text and is probably a scan. Download it and upload it here so the page reader can try. This link was not treated as read.',
    linkTooLarge: 'The page is too large to finish reading. Paste the part you need or upload the file. This link was not treated as read.',
    linkTooMany: 'Only five public links can be read at once. Remove the extra URLs and send again.',
    linkUnread: 'This page was not read and will not be treated as read.',
    linkBusy: 'Too many link reads just now. Please wait and try again. This link was not treated as read.',
    attachRemove: 'Remove',
    speech: 'Voice',
    speechStop: 'Stop',
    speechWorking: 'Text',
    speechHint: 'Tap Voice to start recording, then tap Stop to transcribe. Allow microphone access for this site.',
    speechListening: 'Listening — tap to stop',
    speechLive: 'Listening. Tap Stop to finish.',
    speechLeft: (seconds) => `${seconds}s left`,
    speechTranscribing: 'Turning speech into text…',
    speechFail: 'Voice transcription failed. Try again or type.',
    speechDenied: 'The browser blocked the microphone. Click the lock icon in the address bar, allow microphone, then refresh.',
    speechNoMic: 'No microphone was found. Check your input device and try again.',
    speechBusy: 'The microphone is in use by another app. Close it and try again.',
    speechEmpty: 'Nothing was heard. Speak a short sentence closer to the mic, then stop.',
    speechUnsupported: 'This browser cannot record audio. Use the latest Chrome or Edge, or type instead.',
    thinkingUpload: 'Reading your upload and searching the knowledge base…',
    quotaExceeded: 'Daily consultation quota is used up. It resets at midnight Beijing time.',
    quotaUnlimited: 'No daily limit',
    quotaLine: (used, limit) => `Today ${used} / ${limit} (resets at midnight Beijing time)`,
    quotaUpgrade: 'Upgrade',
  },
}

/** general: 普通会员+（每日试用额度）；professional: 高级会员+ */
const ENTRY_LEVEL = {
  general: 'free',
  professional: 'premium',
  tcm: 'premium',
}

function formatQuotaTokens(n, lang) {
  const v = Math.max(0, Number(n) || 0)
  if (lang === 'zh') {
    if (v >= 10000 && v % 10000 === 0) return `${v / 10000}万`
    if (v >= 10000) return `${(v / 10000).toFixed(1).replace(/\.0$/, '')}万`
    return String(v)
  }
  if (v >= 1000 && v % 1000 === 0) return `${v / 1000}k`
  if (v >= 1000) return `${(v / 1000).toFixed(1).replace(/\.0$/, '')}k`
  return String(v)
}

export default function Consult() {
  const { lang } = useLocale()
  const { user, loading, getToken } = useAuth()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const t = COPY[lang] || COPY.zh
  const disclaimer = DISCLAIMER[lang] || DISCLAIMER.zh
  const [profile, setProfile] = useState(null)
  const [profileStatus, setProfileStatus] = useState('off')
  const [useHealthProfile, setUseHealthProfile] = useState(false)
  const [sessions, setSessions] = useState([])
  const [sessionsStatus, setSessionsStatus] = useState('loading')
  const [clearing, setClearing] = useState(false)
  const [chatNonce, setChatNonce] = useState(0)
  const [quota, setQuota] = useState(null)
  const [draftSeed, setDraftSeed] = useState('')

  const rawEntry = params.get('entry')
  const entry = rawEntry === 'professional' || rawEntry === 'tcm' ? rawEntry : 'general'
  const homePath = entry === 'tcm' ? '/tcm-prevention' : '/solutions'
  const visibleSessions = sessions.filter((row) => (
    entry === 'tcm' ? row.entry === 'tcm' : row.entry !== 'tcm'
  ))
  const sessionId = params.get('session') || ''
  const required = ENTRY_LEVEL[entry]
  const token = getToken?.()
  const allowed = Boolean(user && token) && (
    required === 'free' || hasLevelAccess(user.level, required, { isGuest: false })
  )

  function refreshSessions() {
    if (!token) {
      setSessions([])
      setSessionsStatus('missing')
      return
    }
    setSessionsStatus('loading')
    fetchConsultSessions(token)
      .then((rows) => {
        setSessions(rows)
        setSessionsStatus('ready')
      })
      .catch(() => {
        setSessions([])
        setSessionsStatus('error')
      })
  }

  function refreshQuota() {
    if (!token) {
      setQuota(null)
      return
    }
    fetchConsultQuota(token)
      .then((data) => setQuota(data))
      .catch(() => { /* 额度条失败不挡咨询 */ })
  }

  useEffect(() => {
    if (!token || !useHealthProfile) {
      setProfile(null)
      setProfileStatus('off')
      return
    }
    let cancelled = false
    setProfileStatus('loading')
    fetchConsultProfile(token).then((result) => {
      if (cancelled) return
      setProfile(result.profile)
      setProfileStatus(result.status)
    })
    return () => {
      cancelled = true
    }
  }, [token, useHealthProfile])

  useEffect(() => {
    if (!token || !allowed) return
    setSessionsStatus('loading')
    let cancelled = false
    fetchConsultSessions(token)
      .then((rows) => {
        if (cancelled) return
        setSessions(rows)
        setSessionsStatus('ready')
      })
      .catch(() => {
        if (cancelled) return
        setSessions([])
        setSessionsStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [token, allowed])

  useEffect(() => {
    if (!allowed) return
    const draft = takeConstitutionConsultDraft()
    if (draft) setDraftSeed(draft)
  }, [allowed])

  useEffect(() => {
    if (!token || !allowed) {
      setQuota(null)
      return
    }
    let cancelled = false
    fetchConsultQuota(token)
      .then((data) => {
        if (!cancelled) setQuota(data)
      })
      .catch(() => {
        if (!cancelled) setQuota(null)
      })
    return () => {
      cancelled = true
    }
  }, [token, allowed])

  const uploadPolicy = consultAttachmentPolicy({
    email: user?.email,
    siteAdmin: Boolean(user?.site_admin),
  })

  const chatCopy = useMemo(
    () => ({
      empty: t.empty,
      emptyGeneral: t.emptyGeneral,
      emptyProfessional: t.emptyProfessional,
      emptyTcm: t.emptyTcm,
      placeholder: t.placeholder,
      send: t.send,
      sending: t.sending,
      stop: t.stop,
      thinking: t.thinking,
      checkingCites: t.checkingCites,
      sendFail: t.sendFail,
      networkFail: t.networkFail,
      timeout: t.timeout,
      blocked: t.blocked,
      sources: t.sources,
      relatedReading: t.relatedReading,
      relatedReadingNote: t.relatedReadingNote,
      followups: t.followups,
      followupCats: t.followupCats,
      pubmed: t.pubmed,
      pubmedHint: t.pubmedHint,
      cochrane: t.cochrane,
      cochraneHint: t.cochraneHint,
      europepmc: t.europepmc,
      europepmcHint: t.europepmcHint,
      thinkingPubmed: t.thinkingPubmed,
      modeLabel: t.modeLabel,
      composerModeNow: t.composerModeNow,
      composerSourcesOff: t.composerSourcesOff,
      composerSourcesHere: t.composerSourcesHere,
      composerTcmSources: t.composerTcmSources,
      composerUseProfessional: t.composerUseProfessional,
      composerUseGeneral: t.composerUseGeneral,
      sessionModeNote: !sessionId
        ? ''
        : entry === 'professional'
          ? t.sessionProfessionalNote
          : entry === 'tcm'
            ? t.sessionTcmNote
            : t.sessionGeneralNote,
      modeName: entry === 'tcm' ? t.tcmTitle : entry === 'professional' ? t.professional : t.general,
      historyLoading: t.historyLoading,
      loadFail: t.loadFail,
      disclaimer,
      handoffReady: t.handoffReady,
      downloadWord: t.downloadWord,
      downloadBusy: t.downloadBusy,
      downloadFail: t.downloadFail,
      helpful: t.helpful,
      feedbackExists: t.feedbackExists,
      crisisContinue: t.crisisContinue,
      downvote: t.downvote,
      downvoteDone: t.downvoteDone,
      downvotePick: t.downvotePick,
      downvoteSkip: t.downvoteSkip,
      downvoteOffTopic: t.downvoteOffTopic,
      downvoteNoSource: t.downvoteNoSource,
      downvoteTooLong: t.downvoteTooLong,
      downvoteUnclear: t.downvoteUnclear,
      downvoteOther: t.downvoteOther,
      downvoteFail: t.downvoteFail,
      docTitle: t.title,
      docFooter: t.docFooter,
      filePrefix: t.filePrefix,
      attach: t.attach,
      attachBusy: t.attachBusy,
      stepUpload: t.stepUpload,
      stepRead: t.stepRead,
      stepAnswer: t.stepAnswer,
      attachHintShort: t.attachHintShort,
      attachHintMore: t.attachHintMore,
      attachHintHide: t.attachHintHide,
      attachHint: uploadPolicy.exempt
        ? t.attachHintExempt
        : user?.site_admin ? t.attachHintAdmin : t.attachHint,
      attachDefault: t.attachDefault,
      attachTooLarge: t.attachTooLarge,
      attachHeic: t.attachHeic,
      attachScannedPdf: t.attachScannedPdf,
      attachPdfFail: t.attachPdfFail,
      attachEmptyDoc: t.attachEmptyDoc,
      attachOldDoc: t.attachOldDoc,
      attachUnsupported: t.attachUnsupported,
      attachLimit: uploadPolicy.exempt
        ? t.attachLimitExempt
        : user?.site_admin ? t.attachLimitAdmin : t.attachLimit,
      attachTransport: t.attachTransport,
      attachImageUnread: t.attachImageUnread,
      linkFail: t.linkFail,
      linkUnsafe: t.linkUnsafe,
      linkBlocked: t.linkBlocked,
      linkPaywall: t.linkPaywall,
      linkScanned: t.linkScanned,
      linkTooLarge: t.linkTooLarge,
      linkTooMany: t.linkTooMany,
      linkUnread: t.linkUnread,
      linkBusy: t.linkBusy,
      attachRemove: t.attachRemove,
      speech: t.speech,
      speechStop: t.speechStop,
      speechWorking: t.speechWorking,
      speechHint: t.speechHint,
      speechListening: t.speechListening,
      speechLive: t.speechLive,
      speechLeft: t.speechLeft,
      speechTranscribing: t.speechTranscribing,
      speechFail: t.speechFail,
      speechDenied: t.speechDenied,
      speechNoMic: t.speechNoMic,
      speechBusy: t.speechBusy,
      speechEmpty: t.speechEmpty,
      speechUnsupported: t.speechUnsupported,
      thinkingUpload: t.thinkingUpload,
      quotaExceeded: t.quotaExceeded,
    }),
    [t, disclaimer, entry, sessionId, user?.site_admin, uploadPolicy.exempt],
  )

  function setEntry(next) {
    if (next === entry) return
    const sp = new URLSearchParams(params)
    sp.set('entry', next)
    sp.delete('session')
    setParams(sp, { replace: true })
    setChatNonce((n) => n + 1)
  }

  function newChat() {
    const sp = new URLSearchParams(params)
    sp.delete('session')
    sp.delete('q')
    setParams(sp, { replace: true })
    setChatNonce((n) => n + 1)
  }

  async function renameOneSession(row, title) {
    if (!token || !row?.id) return
    const data = await renameConsultSession(token, row.id, title)
    const next = String(data?.title || title).trim()
    setSessions((prev) => prev.map((s) => (s.id === row.id ? { ...s, title: next } : s)))
  }

  async function deleteOneSession(row) {
    if (!token || !row?.id) return
    if (!window.confirm(t.deleteConfirm)) return
    try {
      await deleteConsultSession(token, row.id)
      setSessions((prev) => prev.filter((s) => s.id !== row.id))
      if (sessionId === row.id) newChat()
    } catch {
      setSessionsStatus('error')
    }
  }

  async function clearAllSessions() {
    const rows = sessionsToClear(visibleSessions, entry)
    if (!token || !rows.length || clearing) return
    const modeName = entry === 'tcm' ? t.tcmTitle : entry === 'professional' ? t.professional : t.general
    if (!window.confirm(t.clearConfirm(modeName))) return
    setClearing(true)
    try {
      for (const row of rows) {
        await deleteConsultSession(token, row.id)
      }
      const drop = new Set(rows.map((row) => row.id))
      setSessions((prev) => prev.filter((row) => !drop.has(row.id)))
      setSessionsStatus('ready')
      if (drop.has(sessionId)) newChat()
    } catch {
      setSessionsStatus('error')
    } finally {
      setClearing(false)
    }
  }

  function openSession(row) {
    if (!row?.id) return
    const sp = new URLSearchParams(params)
    sp.set('session', row.id)
    sp.delete('q')
    if (row.entry === 'professional' || row.entry === 'general' || row.entry === 'tcm') {
      sp.set('entry', row.entry)
    }
    setParams(sp, { replace: true })
    setChatNonce((n) => n + 1)
  }

  function onSessionChange(id) {
    if (!id || id === sessionId) {
      refreshSessions()
      return
    }
    const sp = new URLSearchParams(params)
    sp.set('session', id)
    sp.delete('q')
    setParams(sp, { replace: true })
    refreshSessions()
  }

  const queryFromUrl = (params.get('q') || '').trim()
  const composerSeed = queryFromUrl || draftSeed
  const assessAllowed = hasLevelAccess(user?.level, 'standard', { isGuest: !user })
  const professionalAllowed = hasLevelAccess(user?.level, 'premium', { isGuest: !user })
  const loginTarget = {
    pathname: '/consult',
    search: params.toString() ? `?${params.toString()}` : '',
  }

  if (loading) {
    return (
      <div className="page-consult">
        <aside className="consult-disclaimer page-callout page-callout--warn" role="note">
          <p>{disclaimer}</p>
        </aside>
        <p className="consult-auth-loading" role="status">{t.authLoading}</p>
      </div>
    )
  }

  if (!user || !token) {
    const guestName = entry === 'tcm' ? t.tcmTitle : entry === 'professional' ? t.professional : t.general
    const guestHint = entry === 'tcm'
      ? t.modeHintTcm
      : entry === 'professional'
        ? t.modeHintProfessional
        : t.modeHintGeneral
    return (
      <div className="page-consult">
        <ModulePageHero path={entry === 'tcm' ? '/tcm-prevention' : '/consult'} title={entry === 'tcm' ? t.tcmTitle : t.title} />
        <aside className="consult-disclaimer page-callout page-callout--warn" role="note">
          <p>{disclaimer}</p>
        </aside>
        <div className={`consult-layout ${entry === 'tcm' ? 'consult-layout--single' : ''}`}>
          {entry === 'tcm' ? null : (
            <div className="consult-mode-row">
              <div className="consult-mode-switch" role="group" aria-label={t.modeLabel}>
                <button
                  type="button"
                  className={entry === 'general' ? 'is-active' : ''}
                  aria-pressed={entry === 'general'}
                  onClick={() => setEntry('general')}
                >
                  {t.general}
                </button>
                <button
                  type="button"
                  className={entry === 'professional' ? 'is-active' : ''}
                  aria-pressed={entry === 'professional'}
                  onClick={() => setEntry('professional')}
                >
                  {t.professional}
                </button>
              </div>
              <span className="consult-mode-lock">{getMembershipLevelLabel('premium', lang)}</span>
            </div>
          )}
          <p className="consult-mode-hint">{guestHint}</p>
          <main className="consult-main">
            <div className="consult-gate content-card content-card--padded">
              <h1>{guestName}</h1>
              <p>{t.needLogin}</p>
              <div className="consult-gate-actions">
                <Link to="/login" state={{ from: loginTarget }} className="btn-primary">{t.login}</Link>
                <Link to={homePath}>{entry === 'tcm' ? t.backTcm : t.back}</Link>
              </div>
            </div>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="page-consult">
      <header className="consult-top">
        <button type="button" className="consult-back" onClick={() => navigate(homePath)}>
          <span className="consult-back-arrow" aria-hidden="true" />
          {entry === 'tcm' ? t.backTcm : t.back}
        </button>
      </header>
      <ModulePageHero path={entry === 'tcm' ? '/tcm-prevention' : '/consult'} title={entry === 'tcm' ? t.tcmTitle : t.title} />

      <aside className="consult-disclaimer page-callout page-callout--warn" role="note">
        <p>{disclaimer}</p>
      </aside>

      <div className={`consult-layout ${entry === 'tcm' ? 'consult-layout--single' : ''}`}>
        {entry === 'tcm' ? null : (
          <div className="consult-mode-row">
            <div className="consult-mode-switch" role="group" aria-label={t.modeLabel}>
              <button
                type="button"
                className={entry === 'general' ? 'is-active' : ''}
                aria-pressed={entry === 'general'}
                onClick={() => setEntry('general')}
              >
                {t.general}
              </button>
              <button
                type="button"
                className={entry === 'professional' ? 'is-active' : ''}
                aria-pressed={entry === 'professional'}
                onClick={() => setEntry('professional')}
              >
                {t.professional}
              </button>
            </div>
            {!professionalAllowed ? (
              <span className="consult-mode-lock">{getMembershipLevelLabel('premium', lang)}</span>
            ) : null}
          </div>
        )}
        <p className="consult-mode-hint">
          {entry === 'tcm'
            ? t.modeHintTcm
            : entry === 'professional'
              ? t.modeHintProfessional
              : t.modeHintGeneral}
        </p>
        {allowed ? (
          <SessionList
            sessions={visibleSessions}
            activeId={sessionId}
            loading={sessionsStatus === 'loading'}
            error={sessionsStatus === 'error'}
            lang={lang}
            copy={{
              sessions: t.sessions,
              newChat: t.newChat,
              sessionsEmpty: t.sessionsEmpty,
              sessionsLoading: t.sessionsLoading,
              sessionsError: t.sessionsError,
              untitled: t.untitled,
              clearAll: t.clearAll,
              clearing: t.clearing,
              kindProfessional: t.kindProfessional,
              kindGeneral: t.kindGeneral,
              deleteSession: t.deleteSession,
              renameSession: t.renameSession,
              retentionNote: t.retentionNote,
            }}
            onOpen={openSession}
            onNew={newChat}
            showKind={entry !== 'tcm'}
            onClear={sessionsToClear(visibleSessions, entry).length ? clearAllSessions : undefined}
            onDelete={deleteOneSession}
            onRename={renameOneSession}
            clearing={clearing}
          />
        ) : null}

        <main className="consult-main">
          {!allowed ? (
            <div className="consult-locked content-card content-card--padded">
              <p>{t.needLevel(getMembershipLevelLabel(required, lang))}</p>
              {queryFromUrl ? (
                <p className="consult-lock-query">
                  <span>{t.handoffPreview}</span>
                  {queryFromUrl}
                </p>
              ) : null}
              <Link to={required === 'premium' ? '/payment?plan=premium_monthly' : '/payment?plan=standard_monthly'} className="btn-primary">{t.upgrade}</Link>
              <Link to={homePath}>{entry === 'tcm' ? t.backTcm : t.back}</Link>
            </div>
          ) : (
            <>
              <aside
                className={`consult-profile-banner ${profileStatus === 'ready' ? 'is-ready' : 'is-missing'}`}
                role="status"
              >
                <label className="consult-profile-optin">
                  <input
                    type="checkbox"
                    checked={useHealthProfile}
                    onChange={(event) => setUseHealthProfile(event.target.checked)}
                  />
                  <span>{t.profileOptIn}</span>
                </label>
                <p>
                  {!useHealthProfile ? t.profileOff
                    : profileStatus === 'ready' ? t.profileReady
                      : profileStatus === 'error' ? t.profileError
                        : profileStatus === 'missing' ? t.profileMissing
                          : t.profileLoading}
                </p>
                {!useHealthProfile || profileStatus === 'loading' ? null : (
                  <Link to="/health-questionnaire">
                    {profileStatus === 'ready' ? t.profileUpdate : t.profileFill}
                  </Link>
                )}
                {entry === 'tcm' || (useHealthProfile && profileStatus === 'loading') ? null : assessAllowed ? (
                  <>
                    <Link to="/solutions/risk">{t.profileRisk}</Link>
                    <Link to="/solutions/aging">{t.profileAging}</Link>
                  </>
                ) : (
                  <Link to="/payment?plan=standard_monthly">{t.profileAssessLocked}</Link>
                )}
              </aside>
              {sessionsStatus === 'error' ? (
                <div className="consult-unavailable" role="alert">
                  <p>{t.unavailable}</p>
                  <button type="button" onClick={refreshSessions}>{t.retry}</button>
                </div>
              ) : null}
              {quota ? (
                <aside className={`consult-quota ${!quota.unlimited && quota.remaining === 0 ? 'is-empty' : ''}`} role="status">
                  <p>
                    {quota.unlimited
                      ? t.quotaUnlimited
                      : t.quotaLine(formatQuotaTokens(quota.used, lang), formatQuotaTokens(quota.limit, lang))}
                  </p>
                  {!quota.unlimited && quota.level !== 'premium' ? (
                    <Link to="/payment?plan=premium_monthly">{t.quotaUpgrade}</Link>
                  ) : null}
                </aside>
              ) : null}
              <ChatWindow
                  key={`chat-${entry}-${chatNonce}`}
                  token={token}
                  lang={lang}
                  entry={entry}
                  onSelectEntry={entry === 'tcm' ? undefined : setEntry}
                  initialDraft={composerSeed}
                  copy={chatCopy}
                  profile={useHealthProfile ? profile : null}
                  useHealthProfile={useHealthProfile}
                  sessionId={sessionId || null}
                  onSessionChange={onSessionChange}
                  onSessionTouched={() => {
                    refreshSessions()
                    refreshQuota()
                  }}
                  onQuota={setQuota}
                  quotaRemaining={quota?.unlimited ? null : quota?.remaining}
                  quotaUnlimited={Boolean(quota?.unlimited)}
                  unlimitedUploads={uploadPolicy.unlimitedImages}
                  unlimitedUploadBytes={uploadPolicy.unlimitedImageBytes}
                />
            </>
          )}
        </main>
      </div>
    </div>
  )
}
