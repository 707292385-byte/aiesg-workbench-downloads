# 维护专家技能目录

[编辑推荐目录](https://github.com/707292385-byte/aiesg-workbench-downloads/edit/main/catalog/skills.json)。保存到 main 后，支持远程目录的工作台在打开专家技能页或点击刷新时同步。

| 操作 | 做法 |
| --- | --- |
| 新增推荐 | 在 `skills` 数组中复制一项，填写技能的 `id`、`name`、`summary` 和含作者名的 SkillHub 详情链接 `url`。ID 与详情链接末尾的技能名相同。 |
| 调整卡片 | 修改 `category`、`name`、`summary`，使用 `iconEmoji` 或 HTTPS 图片 `iconUrl` 设置图标。按希望展示的顺序排列数组。 |
| 下架 | 移除该项。保留已安装用户的本地副本，用户仍可从「已安装」找到它。清空推荐请保留空数组 `[]`。 |
| 升级技能 | 在 SkillHub 用同一作者及技能名发布新版。用户刷新后可查看新版本并点「更新」。 |

目录格式版本为 `schemaVersion: 1`。每项使用唯一 ID，一个 ID 始终对应同一个来源。目录保存成功后可在 GitHub 文件历史里恢复旧版本。
