# 知识学堂公开页面

本目录是 AI×ESG 工作台知识学堂在 GitHub Pages 上发布的静态页面。页面定位为方法论拆解、知识关联与可视化解读，不设计学习进度、已读状态或课程完成引导。

首页按“评级方法、披露规则、可持续评估”标签浏览。MSCI 作为已排版的完整方法论突出呈现，保留 33 个关键议题正文，以及方法论总览、评级流程和行业权重映射。A股、港交所和标普全球 CSA 共用 MSCI 的关系结构、主题目录和来源说明版式，但目前仍是结构摘要；完整条文、图表、指标和对应原文须逐批完成原始资料核验后补充。

页面不会发布客户资料、账号信息、工作台运行数据或本地配置。正式工作应回到对应机构或交易所的现行原文核对。

## Halo ESG 社区首页

浏览器和 HaloWork 共用 `community.html`。工作台入口带有 `?embed=1`，站内跳转保留此参数。首页从 `assets/community-public.json` 按日期读取资讯和研究洞察，从 `assets/ai-practice-data.js` 读取 AI 文章。

优秀案例和交流活动维护在 `assets/community-showcase.js`。数组为空时保留栏目，隐藏全部入口，搜索仅包含已发布条目。案例的 `page` 是 PDF 跳转页码，`printed` 是报告印刷页码。上交所《沪市出海企业 ESG 管理实践案例集》按原书编号排列。公司、行业和议题用于检索，`text` 摘述原书，`hint` 为社区编写的披露参考。首页选取前四个带 `featured` 的案例。全部案例按 `pillar` 分类，返回列表时保留筛选、搜索词和浏览位置。原文链接指向上交所 PDF 的案例起始页，`lastPage` 为末页。

活动链接指向主办方原文，`featured` 控制首页推荐，`reviewDate` 表示所列日期是回顾发布日期。可在 `HaloHeadlines` 中按文章 ID 指定桌面和窄屏短标题，详情保留原标题。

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
