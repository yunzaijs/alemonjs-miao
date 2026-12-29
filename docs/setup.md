[返回使用首页](../README.md)

# 安装、配置与群管理

已有可用机器人时，玩家直接看[使用首页](../README.md)。以下步骤由机器人维护者操作。

## 加载两个插件

1. 在 AlemonJS 机器人项目中安装 `alemonjs-mhy` 和 `alemonjs-miao`。在线补图需要带有 `prepareMihoyoIcons` 的 Mhy。可运行 `yarn add alemonjs-mhy@https://github.com/yunzaijs/alemonjs-mhy/archive/3441648f98236bbf7d220f049b905250546266a2.tar.gz` 安装已验证的 release 构建 0.0.17。也兼容包含该接口的 1.0.2 及后续 1.x 版本。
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

素材按需安装。卡片优先读取本地素材，缺图时尝试在线查询与缓存。仅机器人主人可以管理素材，支持 `/喵喵`、`#喵喵` 和 `/miao` 前缀。

| 指令                       | 用途                                             |
| -------------------------- | ------------------------------------------------ |
| `/喵喵素材状态`            | 查看分包、版本与安装状态                         |
| `/喵喵安装素材 原神`       | 公共图标及原神角色、装备、材料。星铁和绝区零同理 |
| `/喵喵安装素材 原神圣遗物` | 单装原神装备包。也支持星铁遗器、绝区零驱动盘     |
| `/喵喵安装素材 星铁高清`   | 单装高清包                                       |
| `/喵喵安装素材 全部`       | 三游 13 个包，含高清，图片约 512.85 MiB          |
| `/喵喵检查素材`            | 校验已安装包                                     |
| `/喵喵修复素材 星铁装备`   | 重新取得指定包并校验                             |
| `/喵喵更新素材`            | 分别更新已安装包，可指定单包                     |
| `/喵喵卸载素材 绝区零高清` | 卸载指定包                                       |

内置 Node.js Git 客户端，无需系统 Git。请持久化机器人工作目录 `data/alemonjs-miao/materials/`。每包校验后独立切换，更新失败保留原版本。新角色指令、别名和计算数据随插件更新。旧版头像和星铁图标包继续兼容。详见[素材清单与维护](artwork.md)。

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

## 自定义公开面板服务

可选环境变量，修改后重启机器人。只填写可信服务提供的 HTTPS 地址前缀，不含 UID、账号、查询参数和片段。服务会收到所查公开 UID，不会收到米游社登录凭据。

| 配置                  | 请求格式                    | 返回格式    |
| --------------------- | --------------------------- | ----------- |
| `MIAO_GS_PROFILE_URL` | 地址前缀加 `/{uid}`         | Enka 原神   |
| `MIAO_SR_PROFILE_URL` | 地址前缀加 `/{uid}?lang=cn` | Mihomo 星铁 |

可通过 `MIAO_GS_PROFILE_NAME`、`MIAO_SR_PROFILE_NAME` 设置「喵喵设置」显示的名称。未配置时使用内置服务。自定义服务超时、错号或无角色详情时，继续使用内置来源。原神国服先查镜像，国际服直连主站。单个备用源限时 4.5 秒，全程限时 15 秒。
