# 知识学堂公开页面

本目录是 AI×ESG 工作台知识学堂在 GitHub Pages 上发布的静态页面。页面定位为方法论拆解、知识关联与可视化解读，不设计学习进度、已读状态或课程完成引导。

首页按“评级方法、披露规则、可持续评估”标签浏览。MSCI 作为已排版的完整方法论突出呈现，保留 33 个关键议题正文，以及方法论总览、评级流程和行业权重映射。A股、港交所和标普全球 CSA 共用 MSCI 的关系结构、主题目录和来源说明版式，但目前仍是结构摘要；完整条文、图表、指标和对应原文须逐批完成原始资料核验后补充。

页面不会发布客户资料、账号信息、工作台运行数据或本地配置。正式工作应回到对应机构或交易所的现行原文核对。

## Halo ESG 社区首页

浏览器和 HaloWork 共用 `community.html`。工作台入口带有 `?embed=1`，站内跳转保留此参数。首页从 `assets/community-public.json` 按日期读取资讯和研究洞察，从 `assets/ai-practice-data.js` 读取 AI 文章。

优秀案例和交流活动维护在 `assets/community-showcase.js`。数组为空时保留栏目，隐藏全部入口，搜索仅包含已发布条目。首页选取前四个带 `featured` 的案例。首页卡片、全站搜索与全部案例统一链接到 `cases.html?id=编号`。无编号时进入案例目录，支持按环境、社会、治理筛选，搜索企业、行业、议题和摘要，返回后保留筛选和位置。工作台访问时保留 `embed=1`。

上海证券交易所《沪市出海企业 ESG 管理实践案例集》（2026 年 11 月）按原书 1 至 31 编号。目录中的 `text` 为摘要，文末 `hint` 是社区编写的披露参考。正文在 `assets/casebook/sse-202611.js`，按案例号与公司名称核对，保留原书标题、正文、当期评级、图表和来源。段落记录依次为类型、PDF 页码及内容，图片记录文件名和像素尺寸，原图位于同名目录，按 PDF 页和页内顺序编号。原文链接指向上交所 PDF 对应页，`printed` 为印刷页码，`page` 和 `lastPage` 为 PDF 首末页。维护时按原书逐段核对跨页正文和同页案例分界，核对图片序号和来源。

本地活动填写 `page`，首页和搜索结果直接进入详情页。日期待定时用 `dateLabel` 展示候选时间，`status` 展示报名状态。`event.html` 通过独立飞书表单收取报名，使用「我的微信」的个人二维码。报名结束后关闭表单并同步修改活动状态和入口，报名名单仅在飞书中管理。外部活动链接指向主办方原文，`featured` 控制首页推荐，`reviewDate` 表示所列日期是回顾发布日期。可在 `HaloHeadlines` 中按文章 ID 指定桌面和窄屏短标题，详情保留原标题。

## 关于 Xiao〇

`profile.html` 使用 `assets/community-profile.css` 和 `assets/community-profile.js`。右上角使用 HaloWork 原版圆环 `assets/halowork-ring.png`，头像与四项服务插画沿用 `assets/community/` 的原图。首页和个人页共用 `assets/community-actions.css`。我的微信展示个人二维码，打赏作者使用原微信收款码。独立网页直接弹出飞书表单，工作台通过专用消息通道接收提问与纠错请求，在社区外层打开固定表单。`?open-form=question` 可直达提问表单。

## 更新知识学堂数据

重新生成公开数据：

```bash
node scripts/build_knowledge_pages.cjs
```

本地预览：

```bash
python3 -m http.server 18900 --bind 127.0.0.1 --directory knowledge-pages
```

发布地址：<https://707292385-byte.github.io/aiesg-workbench-downloads/academy/>
