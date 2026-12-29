[返回使用首页](../README.md)

# 源码构建与数据维护

以下命令在源码仓库执行。正常使用机器人无需运行数据同步脚本。

## 构建与验证

1. 使用 Node.js 22 和 Yarn Classic 1.22.22，执行 `yarn install --frozen-lockfile`。
2. `yarn build` 生成 lib，`yarn test` 构建并运行单元测试。
3. 本地联调使用 Node.js 22.15+，先分别构建同级 alemonjs-mhy 和本项目。`yarn app:local` 在本次喵喵进程中加载同级米哈游构建作为依赖。双插件同时挂载回归在米哈游项目运行 `yarn test:paired`。

### 发布与维护

- 只取构建产物时可用 release 分支的单分支浅克隆。源码构建请使用含 scripts 的开发分支。完整 Git 历史仍包含历代素材。
- 三游新包按[素材清单与维护](artwork.md)构建和校验。下列旧包流程仅适用于兼容分支。
- 头像分别位于 `materials-gs` 和 `materials-sr` 分支的 `face/`，星铁图标位于 `materials` 分支的 `icon/`。各包独立递增版本。当前无清单的初版按内置提交识别，以后更新图片无需发布插件。
- 在对应素材分支的干净检出中准备图片。回到源码仓执行 `node --import tsx scripts/material-manifest.mjs gs 2 /绝对路径/素材分支目录`。包名分别为 `gs`、`sr`、`icons`，首次升级用 2，以后每次递增。脚本按相对路径排序，将路径、零字节和原始图片逐项写入 SHA-256，生成根目录 `materials.json`。
- 核对数量和变更，把清单和全部图片改动放在同一个提交，发布至对应素材分支。等待 GitHub Raw 和 Git 镜像同步后执行 `/喵喵更新素材 原神头像` 等命令验证。修正错误版本时递增版本号重新发布。镜像只传输 Git 数据，不能替换官方清单。
- 使用干净的构建输出发布。构建后执行 `node --test tests/materials.test.mjs` 检查分包，设置 `MIAO_TEST_DOWNLOAD=1` 可额外验证真实下载。

## 百科索引

- 首次使用按需获取米游社公开百科。完整索引在机器人工作目录运行 `yarn build && yarn wiki:sync`，之后可重跑增量刷新。跨工作目录时统一设置 `MIAO_WIKI_DIR`。默认保存到 data/alemonjs-miao/wiki，目录一天、正文七天后重新读取时更新，断网优先使用旧缓存。原图由新版 Mhy 的图片缓存按需获取。

## 离线数据更新

> 把示例路径换成本地参考项目的实际路径。星铁先更新图鉴与材料，再同步逐级数据。更新后重新构建。

| 更新内容               | 在项目根目录执行                                                |
| ---------------------- | --------------------------------------------------------------- |
| 星铁图鉴               | `node scripts/sync-sr-atlas.mjs /path/to/miao-plugin/resources` |
| 星铁养成材料           | `node scripts/sync-sr-costs.mjs /path/to/miao-plugin/resources` |
| 星铁逐级数据           | `node scripts/sync-sr-levels.mjs /path/to/xiaoyao-cvs-plugin`   |
| 星铁逐级校验（构建后） | `node scripts/check-sr-levels.mjs /path/to/xiaoyao-cvs-plugin`  |
| 伤害倍率               | `node scripts/sync-damage.mjs /path/to/miao-plugin/resources`   |
| 原神武器               | `node scripts/sync-weapons.mjs /path/to/miao-plugin`            |
| 星铁光锥               | `node scripts/sync-cones.mjs /path/to/miao-plugin`              |
| 装备别名               | `node scripts/sync-equipment-aliases.mjs /path/to/miao-plugin`  |
| 圣遗物主词条           | `node scripts/sync-main-stats.mjs /path/to/miao-plugin`         |
| 料理与多语言题         | `node scripts/sync-quiz-special.mjs /path/to/package`           |
| 卡池与情报题           | `node scripts/sync-quiz-pools.mjs /path/to/miao-plugin`         |
| 剧诗舞台               | `node scripts/sync-theater-stages.mjs`                          |
| 生日贺图               | `node --import tsx scripts/sync-quiz-birthdays.mjs`             |

料理与多语言题使用解压后的 genshin-db 5.2.18。生日贺图脚本扫描近 380 天，每个名称保留最新一条。主词条索引来自 `resources/meta-gs/artifact/artis-mark.js`，许可见 `src/assets/gs/weapons.LICENSE`。逐级数据按角色编号、晋阶材料和总量校验，欢愉开拓者的两种形态共用费用表。

## 原神旧面板离线转换

在安装好依赖的 Miao 源码仓库执行。输入为以 9 至 10 位 UID 命名的 JSON 文件或平铺目录，输出目录须为新路径。将示例路径换成本机路径。

```sh
# 旧版喵喵面板按本地字典转换成 GsPanel 核心数据
yarn panel:convert ./old-panels ./gs-export --plugins /path/to/Miao-Yunzai/plugins --to gspanel

# GsPanel 转换为 Miao 的 ProfileData，附带每名角色的静态图片
yarn panel:convert ./gs-export ./miao-export --plugins /path/to/Miao-Yunzai/plugins --cards
```

转换 GsPanel 输入可省略 `--plugins`。转换旧喵喵输入需提供 `panel-plugin/resources/meta` 和 `miao-plugin/resources/meta-gs` 所在的 plugins 目录。默认输出 Miao 格式，可直接从旧喵喵转换。附加 `--cards` 会用本机浏览器渲染，提供素材目录时从中读取角色、武器、圣遗物图片。工具不运行参考插件，不上传文件，不改动原面板、账号绑定或 Redis。部分文件失败时退出码非零，可检查每个文件的提示和已成功输出的文件。

旧面板按突破阶段插值计算静态属性，包含主副词条与字典内的常驻两件套效果。保留基础天赋等级与 GsPanel 命座加成字段。缺少对应字典的角色或装备可能无法转换。武器被动、战斗增益、伤害和旧评分不重建。卡片上的评分由 Miao 重新计算。输出为离线文件，未接管机器人在线展示柜。
