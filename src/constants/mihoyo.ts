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
  installMaterials: /^[/!！#＃](喵喵|miao)安装素材\s*(原神头像|星铁头像|星铁图标|星铁|原神|全部|gs|sr|icons)?$/,
  help: /^[/!！#＃](喵喵|miao)(帮助|菜单|menu|help|模块)$/,
  calendar: query(/(?:日历|活动日历|素材日历)/, all),
  profileList: query(/(?:面板|更新面板)(?:列表)?/, both, uid),
  profileDetail: characterQuery(/\s*(?:详细|面板|详情|面板详情|伤害)/, { tail: uid }),
  artifactList: query(/(?:圣遗物|遗器)(?:列表|总览)/, both, uid),
  trainingStat: query(/(?:练度统计|练度|角色统计)/, both, uid),
  rankList: characterQuery(/\s*(?:分|评分|圣遗物|遗器|双爆|双暴|ACE)?\s*(?:排名|排行)榜?/),
  groupTop: characterQuery(null, { before: /(?:群内|群)?(?:最强|最高|极限|第一)\s*/ }),
  rankAdmin: /^[/!！#＃]喵喵排名(开启|关闭|重置)$/,
  roleCombat: query(/(?:幻想真境剧诗|剧诗)/, '原神'),
  hardChallenge: query(/(?:幽境危战|幽境|危战)/, '原神'),
  srGuide: characterQuery(guideSuffix, { games: '星铁', roster: srNames }),
  charWiki: characterQuery(/(?:资料|天赋|技能|命座|命之座)/, gsOnly),
  strategy: characterQuery(/(?:攻略|功略)/),
  banner: new RegExp(
    prefix +
      '(?:' +
      '(?:喵喵|原神)(?:(?:四星|五星)?(?:角色|武器|up)?(?:复刻统计|复刻卡池|卡池)|卡池统计|祈愿|(?:四星|五星)(?:角色|武器)?统计)' +
      '|(?:喵喵|原神)?(?<character>' +
      gsNames +
      ')(?:复刻)?(?:统计|卡池|祈愿))$'
  ),
  gachaDetail: query(/(?:抽卡|抽奖|(?:联动)?(?:角色|武器|光锥)(?:联动)?|常驻|集录|up)池?(?:记录|祈愿|分析)/),
  gachaStat: query(/(?!角色统计$)(?:全部|抽卡|抽奖|(?:联动)?(?:角色|武器|光锥)(?:联动)?|常驻|集录|up|版本)池?统计/),
  abyss: query(/(?:本期|上期)?(?:深渊|深境|深境螺旋|混沌回忆|混沌|忘却之庭|忘却)[ 0-9]*/),
  abyssStat: query(/角色(?:持有率?|命座|命之座)(?:分布|统计)?/, '原神'),
  abyssUsage: query(/(?:深渊|幽境|危战|幽境危战)(?:角色)?(?:出场|使用)率?(?:统计)?/, '原神'),
  todayMaterial: query(/(?:今日|今天|每日|我的|明天|明日|周[1-7一二三四五六日])?(?:素材|材料|天赋)[ 0-9]*/, '原神'),
  avatarCard: query(/角色卡片/, all),
  avatarWife: query(
    /(?:老婆|媳妇|妻子|娘子|宝贝|老公|丈夫|夫君|郎君|死鬼|女朋友|女友|女神|女王|女票|男朋友|男友|男神|男票|女儿|闺女|小宝贝|儿子|犬子)(?:(?:设置|选择|指定|添加|列表|查询|是|是谁|照片|相片|图片|写真|图像|卡片).*)?/,
    all
  ),
  profileImgManage: /^[/!！#＃]喵喵(?:(?:上传|添加).+?面板图|(?:移除|清除|删除).+?面板图\d+|.+?面板图列表)$/,
  weapon: query(/(?:五星|四星|5星|4星)?武器\s*\d*/, '原神'),
  weaponWiki: query(/(?<weapon>.+?)(?:武器|光锥)(?:详情|图鉴|说明|介绍)/),
  charMaterial: characterQuery(/(?:升级材料|素材|材料)/, gsOnly),
  charArtis: characterQuery(/(?:圣遗物|遗器)/, { tail: uid }),
  roleCard: query(/(?:月谕圣牌|幻想卡片|圣牌)/, '原神'),
  gameCard: query(/卡片\d{0,2}/, all),
  version: /^[/!！#＃](喵喵|miao)(版本|version)$/,
  admin:
    /^[/!！#＃]喵喵(?:(?:面板|排行|排名|系统|背景|profile|rank|sys)?设置|(?:强制)?(?:更新|图像更新)|安装攻略资源|更新(?:攻略|meta)资源|api|背景帮助|更新日志)$/,
  atlas: characterQuery(/图鉴/),
  genShenMap: query(/(?:刷新|更新)?(?<resource>.+?)在(?:哪|那)里?/, '原神')
} as const;
