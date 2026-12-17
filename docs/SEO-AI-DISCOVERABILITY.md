# 搜索引擎与 AI 可发现性

公开营销页和说明页允许抓取。账户、支付、问卷答案、评估结果、咨询对话、课程学习页、后台和 `/api` 不允许。

规范站点是 `https://www.healthlongevity.cn/`。当前公开部署 `https://healthlongevityplatform.vercel.app/` 提供同一套内容。sitemap 里的网址使用规范站点，避免两套重复收录。关于页写明两个地址。

本站内容只供健康教育与生活方式参考，不替代诊疗、处方或紧急医疗处置。提交收录时不要把页面句子改成诊断或疗效承诺。

## 2026-12-17 再补五条有原文的资讯说明

又给五条原先只有标题的上传资讯写了中文说明。说明日期是 `2026-12-17`。2026-11-24 那五条的日期、slug 和 sitemap `lastmod` 不动。这一批的拼音 slug、旧 `upload-` 301、中文 canonical 也不改，仍然只有中文页。没有审稿人。

核对用的是 PubMed 摘要；睡眠那一条的「约 50 万人」另核对了 Nature 正文，因为摘要没有给出单一分析人数。不写用量，不把时钟、风险比或生活质量上的差值写成已经延寿。

| 条目 | 原文 | 必须写明的限度 |
| --- | --- | --- |
| 睡眠时长与全身器官衰老 | PMID 42129562，DOI 10.1038/s41586-026-10524-5 | 观察研究。约 50 万是英国生物样本库规模，不是每个时钟的分析人数 |
| 一管血与 11 个器官 | PMID 40634782，DOI 10.1038/s41591-025-03798-1 | 44,498 人的血浆蛋白估计，不是临床诊断出的真实年龄 |
| 司美格鲁肽与甲基化时钟 | PMID 42156721，DOI 10.1038/s41467-026-72861-3 | HIV 相关脂肪堆积人群的事后分析，45 人对 39 人 |
| 二甲双胍与衰弱 | PMID 42620010，DOI 10.64898/2026.07.27.26359055 | medRxiv 预印本。去掉体重下降后，Fried 分数没有差别 |
| 延长健康寿命的人体干预 | PMID 42172592，DOI 10.1093/gerona/glag133 | 15 篇、4656 人。终点是内在能力和生活质量，不是寿命 |

对不上的没有写：「4814 人、5.8 年」对不上 Lancet Healthy Longevity 2023（PMID 37148892，分析 92,614 人，中位随访 6.4 年）。「2019 名中国人、三层衰老时钟」没有找到期刊、样本和设计都一致的论文；Cell Reports 2022（PMID 35263580）不是这篇。「Cell、PVN、寿命延长 12%」能对上 Cell 2026 的雄性小鼠实验（PMID 41785851），但摘要没有 12% 这个数字，所以这次也不写。

这次只提交仓库草稿，不合并，不部署，也不向搜索引擎提交站点地图。

## 2026-11-24 五条有原文的资讯说明

只改了五条原先只有标题、摘要为「来自公众号」的上传资讯。每条都先核对了 PubMed 上的同一篇原始论文摘要，再写成本站的中文说明。说明更新日期是 `2026-11-24`。页面上同时保留条目原来的日期。没有审稿人，也没有审稿日期。

这五条的拼音 slug、旧 `upload-` 301、中文 canonical 都不改。它们仍是只有中文的上传卡片，sitemap 不增加英文 `<loc>`。其余只有标题的卡片保持原来的教育性说明。静态稿 `ln-static-1` 到 `ln-static-5` 的英文 alternate 不变。五张成分证据页的链接不变。

| 条目 | 原文 |
| --- | --- |
| DunedinPACE | PMID 35029144，DOI 10.7554/eLife.73420 |
| DO-HEALTH 甲基化时钟 | PMID 39900648，DOI 10.1038/s43587-024-00793-y |
| VITAL 端粒子研究 | PMID 40409468，DOI 10.1016/j.ajcnut.2025.05.003 |
| ASPREE 阿司匹林 | PMID 30221596，DOI 10.1056/NEJMoa1800722 |
| FINGER | PMID 25771249，DOI 10.1016/S0140-6736(15)60461-5 |

页内写出 PMID、DOI 和可点击的 PubMed、DOI 链接。公众号链接仍作为条目原来的来源页。不转载微信全文，不写用量，不把时钟、端粒或测验分数写成治疗或抗衰老疗效。对不上同一篇论文的标题，包括「970 人、3 年」「882 人、4 年运动」、未点名试验的维生素 D 或 Omega-3 标题，以及把 Nature 与 Nature Medicine 混在一起的器官年龄标题，都没有改。

这次只提交仓库草稿，不合并，不部署，也不提交搜索引擎。

## 2026-11-22 可引用页面

这次只改仓库里的预渲染、sitemap、`llms.txt` 和示例 Nginx，不改 ECS 上正在监听的配置，也不代为提交搜索引擎站长平台。

- 每条有标题的公开资讯卡片都有 `/longevity-news/<id>`。已经写了摘要或阅读要点的用原文；只有标题的用本站撰写的教育性说明，并链回来源页。不转载微信公众号全文。栏目页用真正的链接，不用只有井号的锚点。单篇 JSON-LD 的 `url` 是永久链接，`description` 是这段说明。
- 中文卡片写入 sitemap 的 `<loc>`。已经有英文稿的（`ln-static-1` 到 `ln-static-5`）同时给出英文 alternate。只有中文标题的上传卡片不另做英文译文页。
- 栏目 `lastmod` 用公开说明日期 `2026-11-22`。已有摘要的单篇仍用条目自己的日期（`ln-static-1` 为 `2026-07-01`）。新补上说明的只有标题的卡片用 `2026-11-22` 和条目日期里较新的一天。
- 登录和注册仍可打开，但 `noindex`，并且不写入 sitemap 和 `llms.txt` 的可引用网址。引用域名是 `https://www.healthlongevity.cn/`。`https://healthlongevityplatform.vercel.app/` 应整站 301 到这个规范域名的同一路径，不再作为公开入口。
- 产品证据库、中医治未病、转化应用机遇的公开页是栏目说明。逐条商品、体质辨识和机会条目不是公开可抓取语料，这次不为它们编造永久链接。`/products/…` 等没有预渲染文件的路径回退到 `spa-shell.html`（`noindex`，没有首页 canonical），不再回退到首页。
- `/favicon.ico`、`/favicon.png`、`/favicon.svg`、`/apple-touch-icon.png` 在示例 Nginx 里用精确匹配按图片提供。资讯 Atom 在 `/longevity-news/feed.xml`。
- `robots.txt` 仍是 `User-agent: *` / `Allow: /`，GPTBot、OAI-SearchBot、ChatGPT-User、Bytespider、DeepSeek 不单独收紧。这不表示这些系统已经引用本站。

## 2026-11-22 NMN 成分证据试点

只公开一页成分证据，不打开商品目录，也不打开课程。

- 公开网址：`https://www.healthlongevity.cn/products/evidence/nmn`，英文 `https://www.healthlongevity.cn/en/products/evidence/nmn`。这条路径不是 `/products/:id`，所以不会进入登录后的商品详情。
- 预渲染文件是 `products/evidence/nmn/index.html`。`robots` 为 `index,follow`，canonical 指向上述网址。不写 `noindex`，也不写 `Cache-Control: no-store`。
- `/products/nmn`、`/products/1` 以及其他没有预渲染文件的 `/products/…` 仍回退到 `spa-shell.html`（`noindex,nofollow`）。线上 Nginx 若与示例一致，会在该 location 上加 `X-Robots-Tag: noindex, nofollow` 和 `Cache-Control: no-store`。
- 示例配置已经是 `try_files $uri $uri/index.html /spa-shell.html`。文件存在时先出预渲染页，不经过壳。线上 443 只有在把 `/products/` 无条件送到壳、没有先查文件时，才需要为这两个精确路径加例外。本仓库不修改正在监听的 Nginx，也不改 DNS 或安全组。
- `/health-skills/` 与 `/en/health-skills/` 继续 Disallow。
- 这一页不提供用量，也不把研究结果写成治疗或抗衰老疗效。`llms.txt` 只把这一页从“逐条商品不是公开语料”里划出来，商品详情和购物页仍不公开。

同一次公开页扩充还增加了站点说明，仍不打开课程和商品目录：

- `https://www.healthlongevity.cn/faq` 与英文 `/en/faq`：站点问答，使用与其他公开页相同的 FAQPage。不写用量或治疗建议。
- `https://www.healthlongevity.cn/methodology` 与英文 `/en/methodology`：引用习惯。结构化数据仍是 WebPage。例子链到已有的 NMN 证据页，不新增论文结论。
- `/about` 增加「编辑责任」。只写运营主体和联系邮箱，不设具名作者或医学审稿人，因此没有 `/authors`。
- 这些路径不在 `/products/` 下。示例 Nginx 的 `location /` 会按预渲染文件提供，不需要商品壳例外，也不改正在监听的配置。

随后又加了一页成分证据，规则与 NMN 页相同，仍不合并、不部署：

- `https://www.healthlongevity.cn/products/evidence/omega-3` 与英文 `/en/products/evidence/omega-3`。路径不是 `/products/omega-3`，不会进入商品详情。
- 只引用已核对的 PMID 30415628、33190147、30415637、32114706，以及 FDA 2019 年自己的合格声称说明。不写用量，不把试验结果写成预防或治疗。
- 示例 Nginx 仍用原来的 `try_files`。文件存在时先出这一页。线上若把 `/products/` 无条件送到壳，才需要连同 NMN 页一起加精确路径例外。本仓库不改正在监听的配置。

随后又加了维生素 D 成分证据，规则相同，仍不合并、不部署：

- `https://www.healthlongevity.cn/products/evidence/vitamin-d` 与英文 `/en/products/evidence/vitamin-d`。路径不是 `/products/vitamin-d`。
- 只引用已核对的 PMID 30415629、35939577、24729336，FDA 授权健康声称页面，以及 USPSTF 2018 年最终建议。2024 年工作组草案不当作现行结论。不写用量，不把试验结果写成预防或治疗。

随后又加了肌酸成分证据，规则相同，仍不合并、不部署，也不改示例 Nginx、DNS 或安全组：

- `https://www.healthlongevity.cn/products/evidence/creatine` 与英文 `/en/products/evidence/creatine`。路径不是 `/products/creatine`。`/products/creatine` 仍是商品详情的 noindex 壳。
- 中文网址写入 sitemap 的 `<loc>`，英文只作为 hreflang，不另做一条英文 loc。
- 引用已核对的 PMID 29138605、29740583、35984306、36644917、23740606、24934384、25668262、25523279、42035842，欧盟委员会条例 (EU) No 432/2012 合并文本，EFSA Journal 2011;9(7):2303 与 2016;14(2):4400，FDA 对 GRN 000931 的更正答复，卫生部卫监督函〔2008〕323号，以及国家卫生健康委 2023 年第 4 号公告。不写用量，不把肌酸写成药物、治疗或运动表现保证。
- 示例 Nginx 仍用原来的 `try_files`。文件存在时先出这一页。本次不修改该示例文件，也不改正在监听的配置。

随后又加了镁成分证据，规则相同，仍不合并、不部署，也不改示例 Nginx、DNS 或安全组：

- `https://www.healthlongevity.cn/products/evidence/magnesium` 与英文 `/en/products/evidence/magnesium`。路径不是 `/products/magnesium`。`/products/magnesium` 仍是商品详情的 noindex 壳。
- 中文网址写入 sitemap 的 `<loc>`，英文只作为 hreflang，不另做一条英文 loc。
- 引用已核对的 PMID 41000008、27402922、34836329、33865376、39702257、32956536、24696187、30220246，欧盟委员会条例 (EU) No 432/2012 2025-08-20 合并文本（附件标出 EFSA Journal 2009;7(9):1216 与 2010;8(10):1807），欧洲委员会科学委员会 SCF/CS/NUT/UPPLEV/54 Final，FDA 案卷 FDA-2016-Q-3770 的执法裁量信及 2022-01-10 constituent update，GB 28050—2011 附录 D.21，以及国家卫生健康委 2025-09-25 的 GB 28050—2025 问答。不写用量，不把镁写成药物、治疗、运动表现保证或抗衰老干预。
- 示例 Nginx 仍用原来的 `try_files`。文件存在时先出这一页。本次不修改该示例文件，也不改正在监听的配置。

## 2026-11-10 线上核对后补上的

核对的是当时已上线的 `https://www.healthlongevity.cn`（首页约 8.7KB，资讯页约 134KB，均为预渲染 HTML）：

- 首页、关于、方案、资讯栏目返回 200，canonical 指向 `www`，正文在 HTML 里，不依赖执行 JavaScript。
- sitemap 有 17 个栏目网址，`lastmod` 全是 `2026-11-08`，也就是那次部署的日期，不是各页内容真正改过的日期。
- 资讯页有 144 条卡片（标题可检索），但没有单独网址；证据约定「请勿将单篇前沿研究……理解为已在人体证实有效」不在这份 HTML 里，只在打开页面后的脚本中。
- 访问一个不存在的 `/longevity-news/某id` 会落到首页 HTML。公开网页搜索能看到首页、产品、治未病、资讯栏目和注册页。当时还没有单篇网址，所以搜不到单篇不等于「百度已拒绝收录」。

这次只补了这三处：

- 已经写了摘要或阅读要点的资讯才有稳定网址 `/longevity-news/<id>`，并写进 sitemap。只有标题和关键词的卡片仍留在栏目页，不另做空页面。
- sitemap 的栏目日期固定为内容日期 `2026-11-07`；资讯栏目用条目日期和说明补上的 `2026-11-10` 里较新的一天；单篇用条目自己的日期。不再把每次构建当天写进全部 URL。
- 资讯栏目和单篇 HTML 都放上站内原有的证据约定。单篇 JSON-LD 只有标题、摘要、已有日期和来源链接，不编造作者、审稿人或医疗机构背书。

`llms.txt` 仍只是给程序读的目录，并写明它不是百度或其它搜索引擎的收录或排名承诺。

部署仍是：`deploy-ecs.sh` 先构建前端，再等 API 和资讯接口就绪，然后预渲染。Vercel 仍是一个 API 函数。未知地址不再用 `/((?!api/).*)` 回到首页，见下文 2026-11-11。单篇 HTML 作为静态文件优先提供。本机没有资讯接口时，预渲染只会带上 5 篇静态稿；线上 ECS 部署才会把数据库里有摘要的条目一并写成单篇。

回归检查：

```bash
npm run seo:check
npm run build
```

## 公开文件

| 路径 | 作用 |
| --- | --- |
| `/robots.txt` | 允许公开页；拦截账户、支付、接口、后台和需登录的深层路径 |
| `/sitemap.xml` | 上述栏目页，以及已有摘要或阅读要点的资讯单篇。栏目 `lastmod` 用内容日期，单篇用条目自己的日期 |
| `/llms.txt` | 给 Doubao、DeepSeek、ChatGPT 等系统的纯文本摘要，与关于页同一套事实 |
| `/about` | 平台是什么、面向谁、模块、咨询概览、合规声明、网址和最近更新 |

构建命令 `npm run build` 会预渲染上述公开页的标题、说明、Open Graph、Twitter 和 JSON-LD，并把正文放进 HTML，不执行 JavaScript 的抓取器也能读到。`npm run dev` 下这些地址同样可直接查看。

Vercel 先提供 `dist` 里的静态文件（包括 `about/index.html`、`robots.txt`、`sitemap.xml`、`llms.txt`）。找不到文件时，只有 `src/lib/sitePaths.js` 里的动态或登录后路径才回到前端壳；其它地址返回 `404.html`。不要恢复 `/((?!api/).*)` 这种整站回首页的规则，path-to-regexp 6 也不接受更宽的排除正则。Nginx 示例用 `try_files` 找到预渲染页，没有文件且不在动态名单里则 404。Netlify 把公开路径指到对应的 `index.html`，不再使用 `/*` 回首页。新增要收录的公开路由时，把它放进 `src/data/seo.js` 的 `SEO_PAGES`，并在 `netlify.toml` 加上同样的路径映射。新增动态路径时，同时改 `src/lib/sitePaths.js`，让 Vercel、Netlify 和 Nginx 示例保持同一份名单。

不收录：`/account`、`/payment`、`/ops/`、`/org`、`/favorites`、`/health-questionnaire`、`/solutions/risk`、`/solutions/aging`、`/tcm-prevention/constitution`、`/health-skills/` 下的课程页、`/api/`、`/mcp`、`/.well-known/`。

## 本地核对

```bash
npm run dev
```

另开一个终端：

```bash
curl -sS http://localhost:5173/robots.txt
curl -sS http://localhost:5173/sitemap.xml
curl -sS http://localhost:5173/ | tr '\n' ' ' | grep -o '<title>[^<]*</title>'
curl -sS http://localhost:5173/solutions | tr '\n' ' ' | grep -o '<title>[^<]*</title>'
curl -sS http://localhost:5173/about | tr '\n' ' ' | grep -o '<title>[^<]*</title>'
```

浏览器对首页、`/solutions`、`/about` 使用「查看网页源代码」（不要只看开发者工具里脚本改过的 DOM），确认有：

- `<title>` 与 `meta name="description"`
- `og:title`、`og:description`、`twitter:card`
- `application/ld+json`：首页含 `Organization` 与 `WebSite`；关于页和方案页另含 `FAQPage`
- 关于页正文里能直接看到平台说明、咨询界限、免责声明、规范网址和最近更新日期

构建后再看产物：

```bash
npm run build
test -f dist/robots.txt && test -f dist/sitemap.xml && test -f dist/about/index.html
```

## 2026-11-11 自检里和抓取有关的四项

这些改动在仓库和本机构建里可以核对。它们**还没有**写进线上 Nginx。`deploy-ecs.sh` 只会 `nginx -t` 后 reload 机器上现有的站点文件，不会用 `deploy/nginx-healthlongevity.conf.example` 覆盖它。因此提交或合并本分支，不会让裸域名开始 301，也不会让未知网址开始返回 404。

2026-11-11 线上（未改 ECS）核对到的行为：

- `https://healthlongevity.cn/about?x=1` 返回 200，没有 `Location`。裸域名和 `www` 当时由同一段 `server_name` 提供同一份页面。
- `/favicon.ico`、`/favicon.png`、`/favicon.svg`、`/apple-touch-icon.png` 返回首页 HTML（约 8679 字节）。
- `/longevity-news/not-a-real-id` 和 `/en/not-a-page` 返回 200 首页。英文未知路径返回的是英文首页。
- `/assets/missing-file.js` 和 `/images/missing.png` 已经是 404，正文不是首页。这条要保持。
- `/ar/` 的 `lang` 和 `dir` 已是阿拉伯语从右到左，但首页标题和导语仍是英文。

这次在仓库里做了：

- 未知站点路径、未知资讯 id（含 `/en/`、`/ar/`）改为真正的 404 页面 `public/404.html`（`noindex`，不是首页）。已预渲染的栏目和有摘要的资讯文件仍按文件提供。咨询、账户、支付、问卷、课程、产品详情、风险评估、体质辨识等动态或登录后路径仍回退到对应语言的前端壳。`/api/` 不改写。缺的 js、css、图片不再回退成 HTML。
- Vercel 去掉 `/((?!api/).*)` 这种任何未知地址都回首页的规则，只保留上面的动态路径。仍是一个 API 函数 `api/[...path].js`。回退规则用 path-to-regexp 6 编译，避免 Hobby 部署再次因路由语法失败。
- 裸域名 301 到 `https://www.healthlongevity.cn`，路径和查询串保留。Vercel 用主机条件，只匹配 `healthlongevity.cn`，不匹配 `www` 或 `*.vercel.app`。Nginx 示例把裸域名和 `www` 分成两个 server，`return 301 https://www.healthlongevity.cn$request_uri;`。
- 图标用现有 `public/images/logo-longevity-atlas.png` 做成 `favicon.ico`、`favicon.png`、`favicon.svg` 和 `apple-touch-icon.png`，并写进 `index.html`。没有另做医疗认证标志。
- 阿拉伯语首页的标题、导语和首页上的说明改为阿拉伯文，预渲染走同一套 `getHomeCopy('ar')`。资讯正文没有整库翻译，不能说新闻语料已经全部阿拉伯化。
- sitemap 的 `lastmod` 没有改：首页仍是内容日期 `2026-11-07`，资讯栏目仍取说明日期 `2026-11-10` 和条目日期里较新的一天，单篇仍用条目自己的日期（静态稿 `ln-static-1` 为 `2026-07-01`）。不要改成部署当天。

线上要让 301 和 HTML 404 生效，需要在 ECS 上改**正在 listen 443 的那份配置**，而不是只改本仓库。安全做法只复制 Nginx 站点文件，不要把 `.env.prod` 打进新的备份包，也不要把证书私钥贴出来：

```bash
sudo cp /etc/nginx/conf.d/healthlongevity.conf /etc/nginx/conf.d/healthlongevity.conf.bak-YYYYmmddHHMM
# 按 deploy/nginx-healthlongevity.conf.example 修改正在生效的 443 server 后再执行：
sudo nginx -t && sudo systemctl reload nginx
```

回滚是把该 `.bak` 拷回去，再 `nginx -t` 和 reload。站点文件若不是 `conf.d/healthlongevity.conf`，以 `nginx -T` 里实际 include 的路径为准。

`scripts/ops/deploy-ecs.sh` 含 `git reset --hard origin/main`。在得到单独确认之前不要执行它。即便以后执行，顺序仍是：构建前端 → 重启并等待 `/api/health` 和资讯 `module-assets` → 再预渲染 → reload 现有 Nginx。它不会自动套用本示例里的 301/404。

搜索引擎提交仍要站长账号自己做，本仓库不代提交。

## 2026-11-21 移除阿拉伯语版

网站只保留中文和英文，上面 11-11 一节里的阿语首页已不存在。`/ar` 前缀、阿语预渲染页、sitemap 和 hreflang 里的阿语条目，以及 `vercel.json`、`netlify.toml`、`robots.txt` 里的 `/ar` 规则都已删除。线上 Nginx 把 `/ar` 和 `/ar/...` 301 到中文同一路径（写法见示例配置）；Vercel、Netlify 上的 `/ar` 旧链接直接 404。

## Google Search Console

1. 打开 [Google Search Console](https://search.google.com/search-console)，添加资源。规范域名用「网域」资源 `healthlongevity.cn`，或网址前缀 `https://www.healthlongevity.cn/`。
2. 按页面提示完成 DNS 或 HTML 文件验证。验证文件放在站点根目录，不要写进 `robots.txt` 的 Disallow。
3. 左侧「站点地图」提交：`https://www.healthlongevity.cn/sitemap.xml`。这次改动上线后需要再提交一次，否则单篇网址不会出现在你已经交过的那份旧地图里。
4. 用「网址检查」查看 `https://www.healthlongevity.cn/`、`/about` 和 `/solutions`。可索引的页面应是「网址在 Google 上」，抓取结果里能看到标题和说明。
5. 若还要把 Vercel 网址当成单独资源，只验证 `https://healthlongevityplatform.vercel.app/` 即可。sitemap 条目指向规范域名，索引以 `www.healthlongevity.cn` 为准，避免两个主机各收一套重复页。

## 百度站长平台

仓库没有百度账号，也没有替站点完成验证或提交。`robots.txt` 的 `User-agent: *` 已经允许 Baiduspider 抓公开页，并禁止 `/api/`、账户、支付、问卷和咨询对话。不要再加一套只写 `Allow: /` 的 Baiduspider 分组，否则会丢掉这些 Disallow。

1. 打开 [百度搜索资源平台](https://ziyuan.baidu.com/)，用自己的账号添加 `https://www.healthlongevity.cn/`。
2. 验证用 HTML 标签时，把平台给出的 content 填进 `src/data/baiduSiteVerification.js` 的 `BAIDU_SITE_VERIFICATION`。现在是空字符串，页面上不会出现验证 meta。填上之后要重新构建并发布到自建站点，再回平台点验证。也可以用平台提供的文件验证，文件放在站点根目录，不要写进 `robots.txt` 的 Disallow。
3. 验证通过后，在「普通收录 → 资源提交 → sitemap」填写 `https://www.healthlongevity.cn/sitemap.xml`。不要使用需要 token 的推送接口。
4. 旧的 `/longevity-news/upload-…` 要等示例 Nginx 里的 `include` 在机器上生效后，才会 301 到可读 slug。只更新页面文件、不重载这份配置时，旧地址会 404。
5. 不要提交 `/api/`、账户、支付、问卷或咨询对话。

索引有延迟，提交成功只说明平台收到了 sitemap，不表示当天就会出现在搜索结果里。

## 发布后核对两处跳转

下面两条在仓库里已经写成 301，但要等对应环境发布后才生效。Vercel 项目要重新部署 `vercel.json`；自建站要让 `deploy/nginx-news-slug-redirects.conf` 被正在监听的配置 include，再 `nginx -t` 并重载。这次不部署。

```bash
curl -sI https://healthlongevityplatform.vercel.app/en/ | grep -iE 'HTTP/|^location:'
# 期望：301，Location: https://www.healthlongevity.cn/en/

curl -sI https://www.healthlongevity.cn/ar/longevity-news/upload-02ed4811-f8b7-4eef-ac5f-60a231fde76f | grep -iE 'HTTP/|^location:'
# 期望：301，Location 直接是
# https://www.healthlongevity.cn/longevity-news/ni-de-sheng-wu-zhong-you-duo-qiang-shou-wan-shang-de-shou-biao-yi-jing-02ed4811
# 中间不应再出现 /longevity-news/upload-02ed4811-f8b7-4eef-ac5f-60a231fde76f
```

`/en`（没有尾斜杠）、`/ar/`、`/ar/consult`，以及不带 `/ar` 的旧 `upload-` 和 `/en/longevity-news/upload-` 仍应一跳到各自现在的中文规范地址。不要为只有中文的资讯另做英文网址。
