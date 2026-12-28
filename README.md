# 阿柠檬-喵喵

`alemonx` https://github.com/lemonade-lab/alemonx/releases

`alemongo` https://github.com/lemonade-lab/alemongo

`alemondesk` https://github.com/lemonade-lab/alemondesk

> 该包强制依赖 alemonjs-mhy

```bash
yarn add alemonjs-mhy
```

### 指令前缀

管理操作必须以 `/喵喵` 开头。机器人主人在群内使用 `/喵喵排名开启`、`/喵喵排名关闭`、`/喵喵排名重置`。重置会清除本群排名。面板图管理使用 `/喵喵上传胡桃面板图`、`/喵喵胡桃面板图列表`、`/喵喵删除胡桃面板图1`。

通用查询使用 `/喵喵面板`、`/喵喵抽卡统计`、`/喵喵日历` 等。明确指定游戏或已收录角色时可直接查询，如 `/原神面板`、`/星铁日历`、`/胡桃排名`、`/希儿行迹`。也支持将开头的 `/` 换成 `#`、`＃`、`!` 或 `！`。旧的 `/开启排名`、`/面板`、`/日历` 等无前缀指令不再响应。

### 游戏卡片与日历

| 游戏     | 账号概览      | 角色列表          | 活动日历      |
| -------- | ------------- | ----------------- | ------------- |
| 原神     | `/原神卡片`   | `/原神角色卡片`   | `/原神日历`   |
| 星穹铁道 | `/星铁卡片`   | `/星铁角色卡片`   | `/星铁日历`   |
| 绝区零   | `/绝区零卡片` | `/绝区零角色卡片` | `/绝区零日历` |

账号与角色查询使用 alemonjs-mhy 绑定的对应游戏账号，实际字段取决于接口返回和公开设置。星铁挑战使用 `/星铁混沌回忆` 或 `/星铁上期混沌回忆`。原神每日材料使用 `/喵喵今日素材` 或 `/喵喵明日素材`。发送 `/喵喵帮助` 查看更多指令。

### 基础安装与可选素材

基础包自带排版字体、通用背景和必要图标，保留角色名称及图鉴数据。启动不会自动下载头像或技能图标。缺少可选图片时仍可查看文字数据，部分查询会使用游戏接口原本返回的图片。

机器人主人发送 `/喵喵安装素材` 查看各包的大小和安装状态。用 `#` 作为前缀也可以。

| 指令                     | 安装内容                     | 图片净大小 |
| ------------------------ | ---------------------------- | ---------- |
| `/喵喵安装素材 原神头像` | 117 张原神头像               | 3.3 MiB    |
| `/喵喵安装素材 星铁头像` | 90 张星铁头像                | 3.2 MiB    |
| `/喵喵安装素材 星铁图标` | 1,420 张技能、星魂和道具图标 | 23.1 MiB   |
| `/喵喵安装素材 星铁`     | 两个星铁包                   | 26.3 MiB   |
| `/喵喵安装素材 全部`     | 全部三个包                   | 29.6 MiB   |

内置 Node.js Git 客户端 `isomorphic-git`，无需系统 Git。每个包只拉取一个分支的最新一层，依次校验提交、文件数量和 SHA-256。安装到机器人工作目录 `data/alemonjs-miao/materials/`，容器部署时请持久化此目录。无需重启，重复执行会跳过已完成的包。旧版安装的星铁图标可直接复用。

#### 配置 GitHub 镜像

在机器人使用的 AlemonJS YAML 配置中，按优先级填写支持 Git Smart HTTP 的 HTTPS 代理前缀。以下域名是示例，请替换为可用的服务。未配置时直连 GitHub。

```yaml
alemonjs-miao:
  githubMirrors:
    - https://mirror-a.example.org
    - https://mirror-b.example.org/proxy/
```

每个前缀后会追加 `/https://github.com/yunzaijs/alemonjs-miao.git`。失败后依次切换，最后尝试 GitHub。仅提供 ZIP 下载的镜像不适用。聊天指令不接受地址。

#### 发布与维护

- 首次获取代码推荐用 release 分支的单分支浅克隆或版本快照。完整 Git 历史仍包含历代素材。
- 头像分别位于 `materials-gs` 和 `materials-sr` 分支的 `face/`，星铁图标位于 `materials` 分支的 `icon/`。当前版本只接受对应固定提交的分支头。更新分支时需同步发版，旧版未安装用户将无法安装已换版本的包。
- 包定义位于 `src/model/miao/materials.ts`。按文件相对路径升序依次写入路径、一个零字节和图片原始内容，计算 SHA-256。头像名索引位于 `src/assets/character/index.ts`。
- 使用干净的构建输出发布。构建后执行 `node --test tests/materials.test.mjs` 检查分包，设置 `MIAO_TEST_DOWNLOAD=1` 可额外验证真实下载。

### alemongo/alemondesk

- 地址

```sh
https://github.com/yunzaijs/alemonjs-miao.git
```

若访问受限，可使用如下加速地址

```sh
https://ghfast.top/https://github.com/yunzaijs/alemonjs-miao.git
```

- branch

```sh
release
```

> 暂未支持

## 免责声明

- 勿用于以盈利为目的的场景

- 代码开放，无需征得特殊同意，可任意使用。能备注来源最好，但不强求

- 图片与其他素材均来自于网络，仅供交流学习使用，如有侵权请联系，会立即删除

## 引用

|                           Nickname                           | Contribution           |
| :----------------------------------------------------------: | ---------------------- |
| [miao-plugin](https://github.com/yoimiya-kokomi/miao-plugin) | 源码与素材借鉴         |
|                         Enka.Network                         | Enka面板服务           |
|                          Snap.Hutao                          | DGP Studio 的 胡桃 API |
