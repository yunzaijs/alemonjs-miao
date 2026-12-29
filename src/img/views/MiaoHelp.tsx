import React from 'react';

import { Page, Section } from './CardKit.js';

interface HelpItem {
  title: string;
  icon?: string;
  desc: string;
}
interface HelpGroup {
  group: string;
  topic: string;
  list: HelpItem[];
}
const HELP_LIST: HelpGroup[] = [
  {
    topic: '社区',
    group: '绝区零 · 攻略、调频与挑战',
    list: [
      { title: '/绝区零公开展柜', desc: 'Enka 公开数据，默认绑定 UID，可追加空格和 UID' },
      { title: '/绝区零艾莲、星见雅面板刷新', desc: '批量刷新本人角色，最多六名' },
      { title: '/绝区零星见雅满层伤害', desc: '霜月、霰落星殿和四件套模拟' },
      { title: '/绝区零艾莲评分', desc: '六个驱动盘的评分及词条贡献' },
      { title: '/绝区零艾莲满层伤害', desc: '冰伤、影画、核心技与深海访客模拟' },
      { title: '/绝区零面板列表', desc: '登录后查看本人代理人和展柜' },
      { title: '/绝区零艾莲面板', desc: '查看音擎、驱动盘及技能，支持换为伤害' },
      { title: '/绝区零调频帮助', desc: '私聊刷新个人记录，也可导入官方调频链接' },
      { title: '/绝区零抽卡分析', desc: '六频段分别统计，可按频段查询记录' },
      { title: '/绝区零艾莲技能', desc: '普攻、闪避、支援、特殊、连携和核心技，支持指定等级' },
      { title: '/绝区零星见雅影画', desc: '查看六阶意象影画效果' },
      { title: '/绝区零攻略帮助', desc: '查看米游社来源，按编号切换作者' },
      { title: '/绝区零艾莲攻略all', desc: '各来源的最新匹配帖，附发布时间与原帖' },
      { title: '/绝区零A级音擎复刻统计', desc: '切换 S / A 级代理人、音擎间隔榜' },
      { title: '/绝区零卡池历史', desc: '国际服限定频段，按版本或全名查历史' },
      { title: '/绝区零复刻统计', desc: '代理人与音擎复刻次数，不含首发' },
      { title: '/绝区零式舆排名', desc: '仅本群主动提交的本期成绩，支持危局、绝境、拟境' },
      { title: '/绝区零危局提交排名', desc: '公开成绩和 UID 末四位，撤回用 /绝区零危局退出排名' },
      { title: '/绝区零爬塔排名', desc: '分赛季查看，也支持 /绝区零临界排名 和 /绝区零启幕排名' }
    ]
  },
  {
    topic: '社区',
    group: '星布谷地',
    list: [
      { title: '/星布喵喵帮助', desc: '成长记录、周报与群内排行' },
      { title: '/星布保存快照', desc: '仅本人保存，用 /星布成长对比 查看变化' },
      { title: '/星布提交排名', desc: '公开昵称与指标，用 /星布退出排名 移除' }
    ]
  },
  {
    topic: '面板',
    group: '角色面板与评分',
    list: [
      { title: '/喵喵面板', desc: '查看面板列表，更新用 /喵喵更新面板' },
      { title: '/香菱蒸发伤害 万叶', desc: '从展示柜读精通，也可指定 万叶800精通' },
      { title: '/胡桃低血蒸发伤害 钟离夜兰', desc: '模拟护盾和增伤，可单独选择队友' },
      { title: '/星铁流萤强化套装光锥伤害', desc: '铁骑与位面饰品 · 光锥条件对照' },
      { title: '/星铁赛飞儿伤害', desc: '可加「记录值100000 目标3」估算真伤' },
      { title: '/星铁星·存护伤害', desc: '也可查穹·毁灭、三月七·巡猎的技能伤害' },
      { title: '/星铁加拉赫星魂伤害', desc: '酩酊与强化普攻 · /星铁雪衣星魂伤害' },
      { title: '/星铁波提欧伤害', desc: '优势口袋与韧性 · /星铁阮梅星魂伤害 · /星铁灵砂星魂伤害' },
      { title: '/星铁忘归人伤害', desc: '狐祈与超击破 · /星铁星·同谐伤害' },
      { title: '/星铁大丽花伤害', desc: '战技与追击超击破 · 可切换星魂、套装和光锥' },
      { title: '/星铁流萤强化伤害', desc: '超击破 · /星铁瓦尔特伤害 · /星铁花火伤害' },
      { title: '/星铁星期日辅助', desc: '同谐 13 个角色编号 · 可切换伤害与星魂' },
      { title: '/星铁阮梅辅助', desc: '弦外音与残梅绽 · /星铁开拓者·同谐辅助' },
      { title: '/星铁知更鸟星魂辅助', desc: '协奏附伤 · 蒙福者 · 缇宝结界' },
      { title: '/星铁花火光锥辅助', desc: '同谐增益 · /星铁驭空辅助效果' },
      { title: '/星铁灵砂星魂治疗量', desc: '丰饶 7 人 · /星铁藿藿强化星魂治疗量' },
      { title: '/星铁刃强化伤害', desc: '生命倍率 · /星铁镜流伤害 · /星铁藿藿伤害' },
      { title: '/星铁卡芙卡强化伤害', desc: '切换技能版本 · /星铁希儿强化再现伤害' },
      { title: '/星铁真理医生光锥伤害', desc: '追击对照 · /星铁云璃伤害 · /星铁翡翠伤害' },
      { title: '/星铁卡芙卡队伍易伤光锥伤害 桑博', desc: '满层与终结技生效 · /星铁椒丘满层结界伤害' },
      { title: '/星铁卡芙卡伤害 黑天鹅7层', desc: '同柜最多三名队友 · 比较引爆贡献' },
      { title: '/星铁Archer伤害', desc: '回路连接与追击 · /星铁缇宝伤害' },
      { title: '/星铁雪衣光锥伤害5', desc: '三段集火词条替换 · /星铁克拉拉光锥伤害' },
      { title: '/星铁卡芙卡星魂伤害', desc: '触电引爆 · 烬煨减抗 · 奥迹叠层' },
      { title: '/星铁景元星魂伤害', desc: '神君十段 · 青雀暗杠 · 翡翠收债人' },
      { title: '/星铁刃星魂伤害', desc: '毁灭星魂 · 镜流、流萤可切换强化版' },
      { title: '/星铁飞霄星魂伤害', desc: '巡猎星魂 · 希儿可用星魂再现加速伤害' },
      { title: '/星铁大黑塔星魂伤害', desc: '解读、乱破击破、姬子·启行协议与晴歌忆灵' },
      { title: '/星铁丹恒·饮月星魂伤害', desc: '饮月分段、万敌血仇、白厄变身与联动角色' },
      { title: '/星铁火花星魂伤害', desc: '欢愉技笑点对照 · 真珠可切换星魂治疗量' },
      { title: '/星铁遐蝶忆灵伤害', desc: '死龙连携 · 星魂模拟 · 风堇可填累计治疗' },
      { title: '/星铁黄泉星魂伤害', desc: '佩拉、海瑟音、千冶·刃可查减益与伤害' },
      { title: '/星铁三月七护盾', desc: '杰帕德 · 砂金 · 开拓者·存护也可查' },
      { title: '/星铁丹恒·腾荒护盾', desc: '可加同袍攻击3000 · /星铁符玄减伤' },
      { title: '/星铁砂金光锥伤害', desc: '护盾和追击，可加星魂、套装模拟' },
      { title: '/星铁希儿光锥伤害', desc: '7 条命途 · 追击、反击与持续伤害' },
      { title: '/胡桃伤害2', desc: '第 2 项词条替换收益，/胡桃武器2 对比同项武器' },
      { title: '/胡桃伤害', desc: '/胡桃低血蒸发伤害、/甘雨融化伤害、/希儿再现伤害' },
      { title: '/原神胡桃面板图列表', desc: '主人可附图发送 /原神上传胡桃面板图，支持星铁' },
      { title: '/原神敌人等级103', desc: '统一伤害与换装目标等级，重置恢复 90 级' },
      { title: '/胡桃面板', desc: '查看装备与评分，可在末尾加 UID' },
      { title: '/喵喵圣遗物列表', desc: '星铁使用 /星铁遗器列表' }
    ]
  },
  {
    topic: '面板',
    group: '私聊面板备份',
    list: [
      { title: '/原神胡桃武器对比', desc: '按技能比较同类满级武器，武器2 查看第二项' },
      { title: '/星铁希儿换满叠星海巡航', desc: '同命途光锥模拟，可指定等级和叠影' },
      { title: '/原神胡桃换雷神专武', desc: '可用装备简称，换专武默认使用目标角色专武' },
      { title: '/原神胡桃换满精白缨枪', desc: '可指定精炼与等级，如换精5 80+级白缨枪' },
      { title: '/原神胡桃换香菱花+羽', desc: '模拟同展示柜换装，支持武器和星铁遗器' },
      { title: '/原神保存快照 深渊', desc: '保存装备和面板，私聊 /原神装备快照 查看' },
      { title: '/原神快照对比 深渊', desc: '生成还原清单，可追加角色名' },
      { title: '/原神备份面板', desc: '按当前 UID 保存最近两版摘要' },
      { title: '/原神面板备份', desc: '查看已存摘要，最后写入后保留 30 天' },
      { title: '/原神面板变化', desc: '对比展示柜与备份，星铁用 /星铁面板变化' },
      { title: '/原神恢复面板', desc: '交换两版备份，不修改游戏数据' }
    ]
  },
  {
    topic: '社区',
    group: '社区样本统计',
    list: [
      { title: '/原神圣牌交换', desc: '登记本群换牌，用 /原神圣牌退出交换 撤回' },
      { title: '/原神深渊上半配队', desc: '可换下半，加「我的」按持有和练度排序' },
      { title: '/原神幽境第二路配队', desc: '按各路出场次数查询，支持第一至第三路' },
      { title: '/原神幽境配队', desc: '三路阵容不重复，加「我的」匹配已持有角色' },
      { title: '/胡桃社区统计', desc: '深渊与幽境危战的使用、出场和持有情况' },
      { title: '/原神幽境使用率变化', desc: '也可查询 /原神幽境持有率、/原神幽境平均命座' },
      { title: '/原神深渊使用率变化', desc: '本期与上期按百分点比较，按变化幅度排序' },
      { title: '/原神深渊配队', desc: '用 /原神我的深渊配队 匹配持有角色和原始天赋' },
      { title: '/喵喵深渊使用率', desc: '也可用 /喵喵幽境危战使用率' },
      { title: '/喵喵角色持有率', desc: '深渊样本，命座仅统计登场角色' },
      { title: '/喵喵深渊出场率', desc: '出场数除以有效样本数' },
      { title: '/原神角色命座分布', desc: '用 /原神角色2命 查看指定命座比例' },
      { title: '/喵喵角色命座统计', desc: '按登场角色平均命座排序' }
    ]
  },
  {
    topic: '面板',
    group: '圣遗物模拟',
    list: [
      { title: '/喵喵查看副本别名', desc: '用 /喵喵刷副本 绝缘 在两套圣遗物中随机刷取' },
      { title: '/喵喵刷圣遗物 绝缘 时之沙', desc: '可省略套装与部位，重刷替换上次记录' },
      { title: '/喵喵强化圣遗物', desc: '强化 4 级，也可用一键强化圣遗物' },
      { title: '/喵喵查看上次圣遗物', desc: '查看模拟词条与双暴分，不计入排行' }
    ]
  },
  {
    topic: '资料',
    group: '百科与个人清单',
    list: [
      { title: '/原神成就缺项 天地万象', desc: '按个人标记筛选，非游戏账号进度' },
      { title: '/原神成就标记 昨日重现', desc: '多个名称用逗号隔开，成就取消可撤销' },
      { title: '/原神敌人属性 无相之火 90级', desc: '生命和攻击，支持多人倍率' },
      { title: '/原神敌人图鉴 火斧丘丘暴徒', desc: '按名称、类型或元素检索' },
      { title: '/原神书籍 野猪公主', desc: '书名查询与翻页阅读' },
      { title: '/原神书籍全文 蒙德', desc: '搜索本地已索引正文' },
      { title: '/星铁书籍 寄给荣的信', desc: '阅读物同样支持全文检索' }
    ]
  },
  {
    topic: '资料',
    group: '资料检索与对比',
    list: [
      { title: '/原神猜语音', desc: '试听后作答 · /星铁日猜语音' },
      { title: '/原神猜生日贺图', desc: '看局部猜角色 · 揭晓后展示全图' },
      { title: '/原神料理猜角色', desc: '特色料理 · /原神多语言猜角色' },
      { title: '/原神资料猜角色', desc: '生日与配音 · /星铁日配猜角色' },
      { title: '/原神情报猜角色', desc: '八次推理 · /星铁情报作答 卡芙卡' },
      { title: '/原神猜角色', desc: '四选一 · /星铁猜角色 · /原神猜角色排名' },
      { title: '/角色筛选帮助', desc: '按输入顺序分组，使用 + 追加角色' },
      { title: '/原神角色筛选 火 五星', desc: '可组合地区、属性、武器、命途，发筛选指令加 帮助' },
      { title: '/星铁材料反查 伪觉者的期许', desc: '按角色查看晋阶、技能与节点解锁用量' },
      { title: '/原神材料反查 霓裳花', desc: '列出使用该材料的角色' },
      { title: '/星铁角色对比 希儿 景元', desc: '比较基础属性与培养材料' },
      { title: '/星铁文本检索 量子', desc: '检索角色简介与技能文本' },
      { title: '/胡桃语音列表', desc: '按编号查询 /胡桃日语语音 2，或 /星铁希儿语音' },
      { title: '/原神声优查询 陶典', desc: '中日配音演员检索' },
      { title: '/原神生日查询 7月', desc: '按月份或月日查角色生日' }
    ]
  },
  {
    topic: '资料',
    group: '图鉴与养成',
    list: [
      { title: '/原神胡桃配装统计', desc: '社区武器与圣遗物套装使用率' },
      { title: '/胡桃图鉴', desc: '角色图鉴，也可用 /希儿图鉴' },
      { title: '/胡桃天赋', desc: '也可用 /胡桃命座、/胡桃资料' },
      { title: '/希儿行迹', desc: '也可用 /希儿星魂、/希儿素材' },
      { title: '/喵喵天空之翼武器图鉴', desc: '满级属性、技能与培养材料' },
      { title: '/原神查看武器别名', desc: '也可发 /胡桃专武、/星铁查看光锥别名' },
      { title: '/喵喵查看装备 魔女', desc: '按套装或武器别名查询' },
      { title: '/原神护摩之杖武器养成60到90', desc: '指定武器等级区间，汇总突破材料' },
      { title: '/星铁于夜色中光锥养成', desc: '光锥晋阶用量和升级经验' },
      { title: '/星铁于夜色中光锥图鉴', desc: '命途、叠影技能与晋阶材料' },
      { title: '/原神队伍伤害帮助', desc: '私聊按行动模拟，支持星铁' },
      { title: '/原神历史队伍伤害', desc: '按总伤或秒伤对比最近记录' },
      { title: '/喵喵天赋分布', desc: '按天赋等级排序，可查今日或明日秘境' },
      { title: '/喵喵我的今日素材', desc: '按角色和已装备武器筛选，可查明日' },
      { title: '/胡桃素材', desc: '查看角色突破和天赋材料' },
      { title: '/星琼预估', desc: '也支持菲林、水晶，可带版本号' },
      { title: '/7.3原石预估', desc: '米游社作者估算，可查近期与历史版本' },
      { title: '/原神剧诗练度统计', desc: '按当期元素与特邀筛选持有角色，可加年月' },
      { title: '/原神剧诗舞台', desc: '按月查看首领和圣牌挑战，可加六位年月' },
      { title: '/养成计算 刻晴 天赋10/9/10', desc: '私聊优先按已更新面板计算，支持指定区间' },
      { title: '/原神角色筛选 充能沙 雷伤杯', desc: '沙杯冠按图鉴默认权重筛选' },
      { title: '/原神胡桃养成', desc: '角色、武器经验与三项天赋材料' },
      { title: '/星铁克拉拉养成', desc: '角色、光锥经验与四项行迹材料' },
      { title: '/星铁风堇养成', desc: '可在主行迹后填写忆灵技和忆灵天赋等级' },
      { title: '/星铁绯英晋阶预算', desc: '只看晋阶费用和经验，支持起止等级' },
      { title: '/星铁绯英剩余缺口', desc: '私聊填进度，可指定目标或只算晋阶' },
      { title: '/星铁绯英材料缺口', desc: '私聊核对本人库存，可切换全行迹需求' },
      { title: '/星铁绯英全行迹材料', desc: '含晋阶、技能和一次性解锁材料' },
      { title: '/原神胡桃突破', desc: '查看角色突破配图，可切换作者来源' },
      { title: '/星铁赛飞儿培养all', desc: '星铁行迹与培养材料攻略索引' },
      { title: '/原神胡桃攻略all', desc: '七组作者来源，攻略帮助可查看编号' },
      { title: '/原神7.3深渊攻略', desc: '按版本查攻略，可追加来源列表' },
      { title: '/原神清心采集路线', desc: '按图翻页，可选米游社攻略来源' },
      { title: '/原神史莱姆讨伐', desc: '查询怪物材料路线' },
      { title: '/原神胡桃突破材料收集', desc: '角色材料和特产路线' },
      { title: '/喵喵霓裳花在哪里', desc: '查询地图资源位置' }
    ]
  },
  {
    topic: '社区',
    group: '群排行与互动',
    list: [
      { title: '/胡桃排名', desc: '只读查询，双暴榜用 /胡桃双暴排名' },
      { title: '/胡桃提交排名', desc: '向本群公开该角色的 UID 与分数' },
      { title: '/胡桃退出排名', desc: '撤回本人提交的该角色记录' },
      { title: '/群最强胡桃', desc: '查看群内最高分角色面板' },
      { title: '/喵喵老婆', desc: '随机角色，也可用 /喵喵老公' },
      { title: '戳一戳', desc: '戳机器人发送随机角色卡片' }
    ]
  },
  {
    topic: '面板',
    group: '抽卡与卡池',
    list: [
      { title: '/原神抽卡期望 180', desc: '可加 已垫30 必出，武器用 /原神武器期望' },
      { title: '/星铁光锥期望 120', desc: '估算抽取概率，无需绑定账号' },
      { title: '/原神导出抽卡记录', desc: '私聊导出本地 JSON 存档，星铁同理' },
      { title: '/原神更新抽卡记录', desc: '仅私聊，可带官方链接或历史 JSON，星铁同理' },
      { title: '/喵喵抽卡记录', desc: '绑定 UID 后仅私聊发送记录链接' },
      { title: '/原神版本统计', desc: '可查单个版本，星铁同理' },
      { title: '/星铁四星分析', desc: '获取间隔、重复次数和可核实的 UP' },
      { title: '/原神角色全部记录', desc: '全部等级，可换武器或光锥' },
      { title: '/原神出金分布', desc: '星铁跃迁分析 · 绝区零调频分析' },
      { title: '/喵喵抽卡统计', desc: '星铁使用 /星铁抽卡统计' },
      { title: '/原神6.7上半卡池', desc: '活动与集录 · /原神胡桃卡池历史' },
      { title: '/星铁卡池历史', desc: '版本与光锥 · /星铁只需等待卡池详情' },
      { title: '/原神未复刻五星角色', desc: '按间隔排序 · /原神护摩之杖复刻间隔' },
      { title: '/星铁光锥复刻统计', desc: '按次数排序 · /星铁卡芙卡复刻间隔' },
      { title: '/喵喵复刻统计', desc: '社区档案，单角色用 /胡桃复刻统计' },
      { title: '/喵喵四星武器复刻统计', desc: '可切换星级与角色档案' }
    ]
  },
  {
    topic: '管理',
    group: '管理与素材',
    list: [
      { title: '/喵喵别名帮助', desc: '角色昵称、别名列表与主人设置' },
      { title: '/喵喵排名开启', desc: '开启本群排名，限机器人主人' },
      { title: '/喵喵排名关闭', desc: '关闭本群排名，限机器人主人' },
      { title: '/喵喵排名重置', desc: '清空本群排名，限机器人主人' },
      { title: '/喵喵素材状态', desc: '主人使用 · 安装、更新、检查、修复、卸载素材' },
      { title: '/喵喵设置', desc: '面板来源与账号服务入口' },
      { title: '/喵喵排行设置', desc: '在群内查看开关与展示上限' },
      { title: '/喵喵更新日志', desc: '查看当前版本的功能变化' },
      { title: '/喵喵帮助', desc: '查看指令，版本用 /喵喵版本' }
    ]
  }
];

type Shortcut = [string, string];
const topics: Record<string, { title: string; icon: string; description: string; actions: Shortcut[] }> = {
  面板: {
    icon: 'profile',
    title: '面板与抽卡',
    description: '角色评分、模拟与抽卡',
    actions: [
      ['原神面板', '/原神面板'],
      ['星铁面板', '/星铁面板'],
      ['抽卡统计', '/原神抽卡统计'],
      ['账号中心', '/米游社帮助']
    ]
  },
  资料: {
    icon: 'wiki',
    title: '图鉴与检索',
    description: '书籍、成就与角色对比',
    actions: [
      ['胡桃图鉴', '/胡桃图鉴'],
      ['角色对比', '/星铁角色对比 希儿 景元'],
      ['材料反查', '/原神材料反查 霓裳花']
    ]
  },
  社区: {
    icon: 'community',
    title: '社区与排行',
    description: '星布成长与群内排行',
    actions: [
      ['星布', '/星布喵喵帮助'],
      ['深渊使用', '/喵喵深渊使用率'],
      ['角色持有率', '/喵喵角色持有率']
    ]
  },
  管理: {
    icon: 'settings',
    title: '管理与素材',
    description: '设置、版本与可选素材',
    actions: [
      ['查看设置', '/喵喵设置'],
      ['排行状态', '/喵喵排行设置'],
      ['版本信息', '/喵喵版本']
    ]
  }
};
const home: HelpGroup[] = [
  {
    topic: '',
    group: '常用查询',
    list: [
      { title: '/原神面板', icon: 'gs', desc: '展示柜与角色评分' },
      { title: '/星铁面板', icon: 'sr', desc: '展示柜与遗器评分' },
      { title: '/原神胡桃配装统计', desc: '社区武器与圣遗物套装使用率' },
      { title: '/胡桃图鉴', icon: 'role', desc: '天赋、命座与养成' },
      { title: '/星铁抽卡期望 120', icon: 'jade', desc: '角色或光锥概率估算' },
      { title: '/星铁抽卡统计', icon: 'jade', desc: '私聊发送跃迁记录链接导入' },
      { title: '/星布喵喵帮助', icon: 'hyg', desc: '成长记录与群排行' },
      { title: '/喵喵深渊使用率', icon: 'abyss', desc: '社区样本统计' }
    ]
  },
  {
    topic: '',
    group: '分类手册',
    list: Object.entries(topics).map(([topic, info]) => ({ icon: info.icon, title: '/喵喵' + topic + '帮助', desc: info.description }))
  }
];
const shortcuts: Shortcut[] = Object.keys(topics).map(key => [key, '/喵喵' + key + '帮助']);

export function guideContent(topic = '') {
  const info = topics[topic];
  const full = topic === '完整';
  const title = info?.title ?? (full ? '喵喵完整手册' : '喵喵帮助');
  const groups = info ? HELP_LIST.filter(g => g.topic === topic) : full ? HELP_LIST : home;
  const meta =
    topic === '面板'
      ? '绑定 UID 请查看 /米游社帮助'
      : (info?.description ?? (full ? '角色名与游戏名可替换，按需发送下方指令' : '角色面板 · 图鉴资料 · 抽卡分析 · 社区排行'));
  const back: Shortcut = ['喵喵帮助', '/喵喵帮助'];
  const buttons: Shortcut[][] = info
    ? [[...info.actions, back]]
    : full
      ? [[...shortcuts, back]]
      : [
          shortcuts,
          [
            ['星布', '/星布喵喵帮助'],
            ['全部', '/喵喵完整帮助'],
            ['米哈游', '/米哈游帮助']
          ]
        ];
  const footer = info || full ? '/喵喵帮助　返回首页' : '/喵喵完整帮助　全部指令';

  return { title, groups, meta, buttons, footer };
}

export default function MiaoHelp({ topic = '', icons = {} }: { topic?: string; icons?: Record<string, string> } = {}) {
  const { title, groups, meta, footer } = guideContent(topic);

  return (
    <Page kind='guide' title={title} game='common' tag={topic === '完整' ? '全部指令' : topic ? '分类手册' : '指令导航'} meta={meta} footer={footer}>
      {groups.map((g, i) => (
        <Section key={g.group} title={g.group} extra={String(i + 1).padStart(2, '0')}>
          <div className='paper commands'>
            {g.list.map(x => (
              <div key={x.title} className={x.icon && icons[x.icon] ? 'with-icon' : undefined}>
                {x.icon && icons[x.icon] && <img src={icons[x.icon]} alt='' />}
                <strong>{x.title}</strong>
                <small>
                  {x.desc.split(/(\/[^，。 、/]+)/u).map((part, index) => {
                    if (!part.startsWith('/')) {
                      return part;
                    }

                    return (
                      <span key={index} style={{ whiteSpace: 'nowrap' }}>
                        {part}
                      </span>
                    );
                  })}
                </small>
              </div>
            ))}
          </div>
        </Section>
      ))}
    </Page>
  );
}
