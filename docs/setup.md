[返回使用首页](../README.md)

# 安装、配置与群管理

已有可用机器人时，玩家直接看[使用首页](../README.md)。以下步骤由机器人维护者操作。

## 加载两个插件

1. 在 AlemonJS 机器人项目中安装 `alemonjs-mhy` 和 `alemonjs-miao`。已有喵喵时可用 `yarn add alemonjs-mhy` 补齐依赖，当前依赖范围为 `^1.0.0-rc.2`。
2. 在宿主中分别启用两个插件并启动机器人。喵喵加载完成时日志会出现 `Miao Plugin Server Done`。
3. 分别发送 `/米哈游帮助` 和 `/喵喵帮助`，确认两个入口都有回复。再发 `/胡桃图鉴` 检查图片渲染。需要保存榜单、别名和模拟记录时，检查宿主的 Redis 连接。

宿主项目可参考 [AlemonX](https://github.com/lemonade-lab/alemonx/releases)、[AlemonGo](https://github.com/lemonade-lab/alemongo)、[AlemonDesk](https://github.com/lemonade-lab/alemondesk)。喵喵的构建产物位于 `https://github.com/yunzaijs/alemonjs-miao.git` 的 `release` 分支。AlemonGo / AlemonDesk 的直接安装方式暂未支持。

## 设置与版本

- `/喵喵设置` 展示面板来源、本群排行状态和关联服务。`/喵喵排名设置` 与 `/喵喵排行设置` 等效，私聊不读取群配置。
- `/喵喵系统设置` 可跳转到 Mhy 的 `/米游社帮助` 和 `/米哈游帮助`。`/喵喵版本` 读取当前安装包版本，`/喵喵更新日志` 查看功能变化。设置页的快捷按钮仅用于查询。

## 管理本群角色排名

- 在群内用 `/喵喵排行设置` 查看状态。机器人主人可发送 `/喵喵排名开启` 或 `/喵喵排名关闭`。
- **慎用** `/喵喵排名重置`，它会清除群内排名数据。玩家只想撤回自己的成绩时，请用[角色退出排名](group.md)。
- 其他管理操作见[角色别名](library.md#角色别名与昵称)、[面板配图](panels.md#角色面板配图)、[攻略来源](library.md#原神角色攻略)。

## 基础安装与可选素材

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

### 配置 GitHub 镜像

在机器人使用的 AlemonJS YAML 配置中，按优先级填写支持 Git Smart HTTP 的 HTTPS 代理前缀。以下域名是示例，请替换为可用的服务。未配置时直连 GitHub。

```yaml
alemonjs-miao:
  githubMirrors:
    - https://mirror-a.example.org
    - https://mirror-b.example.org/proxy/
```

每个前缀后会追加 `/https://github.com/yunzaijs/alemonjs-miao.git`。失败后依次切换，最后尝试 GitHub。仅提供 ZIP 下载的镜像不适用。聊天指令不接受地址。

[源码构建、数据同步与旧面板转换](maintenance.md)
