# 三游素材清单与维护

[安装及管理命令](setup.md#基础安装与可选素材) · [旧包兼容流程](maintenance.md)

## 包的边界

原神材料包与星铁装备包升级至 v3，其他新包沿用 v2。共 13 包、8,913 张图片、11,760 个索引。按包内内容去重统计文件，名称、别名、编号可指向同一张图片。表内为图片体积，不含 Git、清单、缓存和保留的历史版本。三游常规包合计 181.93 MiB，高清另计 331.08 MiB。

| 分支                    | 内容                                           | 图片数 |    MiB |
| ----------------------- | ---------------------------------------------- | -----: | -----: |
| materials-common        | 公共界面、属性、绝区零技能类别图标             |     88 |   0.36 |
| materials-gs-character  | 原神头像、天赋、被动、命座                     |   1643 |  19.56 |
| materials-gs-equipment  | 武器、65 套圣遗物的 309 个部件                 |    569 |  10.42 |
| materials-gs-item       | 养成材料、物品、敌人                           |   2257 |  66.93 |
| materials-gs-art        | 角色立绘、卡面、祈愿图、武器大图               |    638 |  88.66 |
| materials-sr-character  | 星铁头像、技能、星魂                           |   1599 |  31.57 |
| materials-sr-equipment  | 光锥、65 套遗器和位面饰品的套装图及 200 个部件 |    439 |  11.68 |
| materials-sr-item       | 养成材料、物品、敌人                           |    349 |   3.40 |
| materials-sr-art        | 角色立绘、预览、光锥大图                       |    390 | 148.35 |
| materials-zzz           | 代理人、邦布头像                               |    141 |  11.26 |
| materials-zzz-equipment | 音擎、驱动盘                                   |    139 |   4.36 |
| materials-zzz-item      | 材料、敌人                                     |    402 |  22.39 |
| materials-zzz-art       | 67 位代理人立绘、64 位代理人各三张影画         |    259 |  94.07 |

旧包 materials-gs、materials-sr、materials 继续独立识别，不重复计入新包。旧星铁头像包 v3 保留原 90 张并增加 19 张。安装“星铁图标”会选新角色和材料包，更新已安装的同名旧包仍走旧分支。

## 查图与核对

- 按游戏、类型、名称或编号、部位或技能名建立索引。装备优先匹配套装加部位。原神单件套、星铁四件套和二件套按各自数据表检查。驱动盘按套装取图。
- 本地图片校验成功后直接使用。图标缺失时尝试米游社目录和 Mhy 图片缓存，取不到时保留文本或基础图。高清图独立可选。安装素材不等于离线提供账号、面板或图鉴的在线数据。
- `yarn artwork:check` 从源码生成角色、技能、命座、星魂、养成和武器需求，对照 `scripts/artwork/coverage.json`。有全套离线包时同时核对实物。发布前用 `yarn artwork:check --files` 强制校验文件、索引、数量、SHA-256、版本和历史索引。设置 `MIAO_CHECK_REPORT` 可写出完整差异。
- `yarn artwork:live` 额外查询米游社 16 个分类、Nanoka 代理人表、Yatta 和 StarRailRes 套装编号表。设置 `MIAO_REFERENCE` 后按原神、星铁参考表逐套逐部位检查。本次联网检查核对了 7,937 个需求键。该数字包含编号、部位等，不代表独立图片数。
- 主分支推送和 PR 运行清单检查，周一 02:25 UTC 和手动运行增加联网检查。CI 默认没有素材分支实物和外部参考目录。上游不可用时应排查请求错误，避免拿空结果更新基线。
- `yarn build && yarn artwork:offline` 需要已安装全套新包，拦截网络后检查图鉴、装备部件、绝区零基础索引、抽卡样例。运行中的机器人可用 `/喵喵检查素材` 核对已安装文件。

## 编号和简称

- 原神按 Enka 图标路径中的套装编号和部位查图。24 个武器秘境系列简称使用相应的二星材料图。星铁按 set_id 或遗器路径还原套装。绝区零面板优先按音擎和驱动盘编号匹配，缺编号时使用名称。
- 抽卡详情优先展示本页最新五星高清图，装备图鉴优先使用武器或光锥大图。绝区零影画第二页展示第二和第三张插图。未装高清包时保留原有内容。
- 已装包查不到图标时，在机器人日志查找“本地素材未命中”。同一来源、游戏、类型、名称与编号组合十分钟内去重，最多缓存 256 条。该记录发生在在线补图前。
- 补图规则见 scripts/artwork/supplements.mjs 和 src/assets/artworkAliases.json。四个原神食材取自 Project Yatta，星铁编号 135 套装及部件取自 Mar-7th/StarRailRes。源图变化时核对后再更新摘要。

## 已知缺口与替代

- 原神奇偶男女形态有头像，缺独立立绘和祈愿图。炎烈狮牙有武器图标，缺独立祈愿大图。两张格式异常的武器大图按编号 11422、14512 从 Yatta 补取。
- 星铁姬子·启行的同行协议两种效果共用对应天赋图。
- 绝区零佩洛伊斯、塞西莉亚、休琪的九张影画在本次来源返回 404，检查仅对这三个编号豁免影画，其他代理人要求三张。后两位头像使用官方图鉴。扩展表中的满分观众、沧心遗珠、编号 14169 和七条同名伊埃斯记录没有可用的独立图，也没有对应的官方目录项。后续构建查看 nanoka-missing.json，来源恢复后移除相应豁免。
- 检查覆盖已接入的目录和代码需求。新增游戏分类、图标类型或卡片字段时，需同时扩展 artworkKeys、demand、wiki 分类和离线用例。

## 构建和独立发布

维护端需要 Node.js 22、Yarn Classic、Git、本地 materials 旧分支、同一 plugins 目录下的 miao-plugin 和 ZZZ-Plugin 参考资源。仅使用其数据文件。首次构建使用空缓存和空输出目录，重试同一批次可复用缓存。以下以升到 v3 为例。

```sh
export MIAO_REFERENCE=/path/to/plugins/miao-plugin/resources
export MIAO_BUILD_CACHE=/path/to/fresh-cache
export MIAO_BUNDLES=/path/to/fresh-bundles
yarn artwork:build 3
yarn artwork:check --files --live --record
git diff --stat -- scripts/artwork/coverage.json
yarn artwork:check --files --live
```

检查 missing.json 和 nanoka-missing.json。构建脚本自动保留内容未变的包版本，仅对变更包使用指定的新版本。核对清单差异和来源许可，在对应分支一起提交 materials.json、catalog.json、files、说明及许可文件。按包发布后同步主分支覆盖清单。勿把下载缓存、账号信息或图片目录提交到主分支。

离线分发时将各包放在机器人工作目录 `data/alemonjs-miao/bundles/<分支名>/`，再执行安装命令。运行时安装位置默认为 `data/alemonjs-miao/materials/`，可用 `MIAO_MATERIAL_DIR` 指定，离线包目录随之定位到同级 bundles。构建用的 `MIAO_BUNDLES` 不改变机器人安装位置。
