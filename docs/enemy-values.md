# 原神敌人属性

`/原神敌人属性 无相之火 90级 2人` 同时列出生命值和攻击力。兼容 `/原魔无相之火生命值90级`。默认使用个人敌人等级，未设置时 90 级。支持 1 至 200 级。

名称、等级和修饰因子之间用空格。可选用 2人、3人、4人、深渊房间（如 12-3）或表内秘境名（如忘却之峡）。指定等级优先于副本预设。每个属性按等级曲线、个体倍率和场景倍率相乘，仅在显示时舍入。数据取自本地参考快照，不代表当前版本实测。

在 Miao 仓库用 node scripts/sync-enemy-values.mjs /path/to/Atlas/resource/enemy 更新本地表。脚本只读取 Common.yaml、Enemy.yaml、OtherName.yaml 与 EnemyOtherAttributionData.json，运行时无需加载 Atlas、Yunzai 或联网。上游 Atlas 采用 GPL-3.0，发布前需保留相应授权与来源说明。
