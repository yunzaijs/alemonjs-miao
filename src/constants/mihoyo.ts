import { GS_FACE, SR_FACE } from '../assets/character/index.js';
import { GS_CHARACTERS } from '../model/miao/characters.js';

const prefix = '^[/!！#＃]';
const both = '原神|星铁';
const all = '原神|星铁|绝区零';
const uid = String.raw`\s*(?:\d{9,10})?`;

// 不把任意聊天词语解释成角色名，例如“开启排名”“订单详情”。
function names(values: Iterable<string>) {
  return Array.from(new Set(values))
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
}
const gsNames = names([...GS_FACE, ...Object.values(GS_CHARACTERS).flatMap(c => [c.name, c.abbr])]);
const srNames = names(SR_FACE);
const characters = gsNames + '|' + srNames;
const srCharacter = new RegExp(prefix + '(?:喵喵)?(?:群内|群)?(?:最强|最高|极限|第一)?(?:' + srNames + ')');

export function isStarRailCharacterQuery(text: string) {
  return srCharacter.test(text);
}

// 通用查询需要喵喵或适用的游戏名。管理操作单独定义，不能用游戏名替代喵喵。
function query(body: RegExp, games = both, tail = '') {
  return new RegExp(prefix + '(?:喵喵|(?:' + games + ')(?:喵喵)?)' + body.source + tail + '$');
}
function characterQuery(suffix: RegExp | null, options: { games?: string; roster?: string; before?: RegExp; tail?: string } = {}) {
  const scope = '(?:喵喵|(?:' + (options.games ?? both) + ')(?:喵喵)?)?';

  return new RegExp(
    prefix +
      scope +
      (options.before?.source ?? '') +
      '(?<character>' +
      (options.roster ?? characters) +
      ')' +
      (suffix?.source ?? '') +
      (options.tail ?? '') +
      '$'
  );
}
const gsOnly = { games: '原神', roster: gsNames };
const guideSuffix = /(?<section>资料|天赋|技能|行迹|命座|命之座|星魂|升级材料|素材|材料)/;

export const miaoRouteRules = {
  quiz: /^[/!！#＃](原神|星铁|喵喵)(猜角色帮助|(?:天赋|技能|命座|星魂)?猜角色(?:普通|困难)?|猜角色提示|看答案|结束猜角色|答题)(?:\s+([A-Da-d]))?(?:\s+@([a-f0-9]{8}))?$/,
  domains: /^[/!！#＃](?:喵喵(?:原神)?|原神)查看(?:副本|圣遗物)别名(?:\s*第?\d{1,3}页?)?$/,
  simulator: /^[/!！#＃](?:喵喵(?:原神)?|原神)(刷副本|刷圣遗物|一键强化圣遗物|强化圣遗物|查看上次圣遗物)(?:\s+([^\r\n]{1,42}))?$/,
  archive: /^[/!！#＃](?:喵喵)?(星铁|原神)(书籍检索|书籍全文|书籍|阅读物|敌人图鉴|成就缺项|成就标记|成就导入|成就取消)(?:\s+([^\r\n]{1,1500}))?$/,
  library: /^[/!！#＃](?:喵喵(原神|星铁)?|(原神|星铁))(角色筛选|材料反查|角色对比|文本检索|声优查询|生日查询)(?:\s+([^\r\n]{1,80}))?$/,
  installMaterials: /^[/!！#＃](喵喵|miao)安装素材\s*(原神头像|星铁头像|星铁图标|星铁|原神|全部|gs|sr|icons)?$/,
  help: /^[/!！#＃](喵喵|miao)((?:面板|资料|社区|管理|完整)?帮助|菜单|menu|help|模块)$/,
  profileBackup: /^[/!！#＃](喵喵|星铁|原神)(?:(备份面板|恢复面板|删除面板备份|确认删除面板备份 [a-f0-9]{12})|(面板备份|面板变化)(?:\s+第(\d{1,2})页)?)$/,
  profileList: query(/(?:面板|更新面板)(?:列表)?/, both, uid),
  profileDetail: characterQuery(/\s*(?:详细|面板|详情|面板详情|(?<stance>开E|低血蒸发|低血融化|低血|蒸发|融化|再现加速|再现)?伤害|圣遗物|遗器)/, { tail: uid }),
  artifactList: query(/(?:圣遗物|遗器)(?:列表|总览)/, both, uid),
  rankList: characterQuery(/\s*(?:(?<action>提交排名|退出排名)|(?<metric>分|评分|圣遗物|遗器|双爆|双暴|ACE)?\s*(?:排名|排行)榜?)/),
  groupTop: characterQuery(null, { before: /(?:群内|群)?(?:最强|最高|极限|第一)\s*/ }),
  rankAdmin: /^[/!！#＃]喵喵排名(开启|关闭|重置)$/,
  srGuide: characterQuery(guideSuffix, { games: '星铁', roster: srNames }),
  charWiki: characterQuery(/(?<section>资料|天赋|技能|命座|命之座)/, gsOnly),
  banner: new RegExp(
    prefix +
      '(?:' +
      '(?:喵喵|原神)(?:(?:四星|五星)?(?:角色|武器|up)?(?:复刻统计|复刻卡池|卡池)|卡池统计|祈愿|(?:四星|五星)(?:角色|武器)?统计)' +
      '|(?:喵喵|原神)?(?<character>' +
      gsNames +
      ')(?:复刻)?(?:统计|卡池|祈愿))(?:\\s*第\\d{1,3}页)?$'
  ),
  expectation: new RegExp(
    prefix +
      String.raw`(?:(?:喵喵|原神(?:喵喵)?)(?:抽卡|角色|武器|[0-6]命(?:精[1-5])?|精[1-5])|星铁(?:喵喵)?(?:抽卡|角色|光锥))` +
      String.raw`期望(?:\s+\d+抽?)?(?:\s+已垫\d+抽?)?(?:\s+(?:必出|大保底))?$`
  ),
  gachaLink: /^https:\/\/(?:[\w-]+\.)*(?:mihoyo\.com|hoyoverse\.com)\/[^?#\s]*(?:gacha|warp)[^?#\s]*\?(?=[^\s#]*\bauthkey=)\S+$/i,
  gachaDetail: query(/(?:抽卡|抽奖|(?:联动)?(?:角色|武器|光锥)(?:联动)?|常驻|集录|up)池?(?:记录|祈愿|分析)(?:\s*第\d{1,4}页)?/),
  gachaStat: query(/(?!角色统计$)(?:全部|抽卡|抽奖|(?:联动)?(?:角色|武器|光锥)(?:联动)?|常驻|集录|up|版本)池?统计/),
  abyssStat: query(/角色(?:持有率?|命座|命之座)(?:分布|统计)?(?:\s*第\d{1,3}页)?/, '原神'),
  abyssUsage: query(/(?:深渊|幽境|危战|幽境危战)(?:角色)?(?:出场|使用)率?(?:统计)?(?:\s*第\d{1,3}页)?/, '原神'),
  avatarWife: query(
    /(?<relation>老婆|媳妇|妻子|娘子|宝贝|老公|丈夫|夫君|郎君|死鬼|女朋友|女友|女神|女王|女票|男朋友|男友|男神|男票|女儿|闺女|小宝贝|儿子|犬子)(?:照片|相片|图片|写真|图像|卡片)?/,
    all
  ),
  weaponWiki: query(/(?:(?<weapon>.{1,40}?)(?:武器|光锥|圣遗物|套装)(?:详情|图鉴|说明|介绍)|(?:查看装备|装备查询)\s*(?<lookup>.{0,40}))/),
  charMaterial: characterQuery(/(?<section>升级材料|素材|材料)/, gsOnly),
  version: /^[/!！#＃](喵喵|miao)(版本|version)$/,
  admin: /^[/!！#＃]喵喵(?:(?:面板|排行|排名|系统|profile|rank|sys)?设置|更新日志)$/,
  atlas: characterQuery(/图鉴/),
  genShenMap: query(/(?:刷新|更新)?(?<resource>.+?)在(?:哪|那)里?/, '原神')
} as const;

export const planetRule =
  /^[/!！#＃](?:喵喵)?星布(?:谷地)?(喵喵帮助|保存快照|成长记录|成长对比|周报|提交排名|退出排名|(?:房屋|露卡树|居邻|收藏|图鉴|入住)排[名行]榜?)$/;
