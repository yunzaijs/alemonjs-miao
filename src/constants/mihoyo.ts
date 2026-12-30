import { srGuideAliases } from '../model/miao/srNames.js';
import { dotPattern } from '../model/miao/dotSources.js';
import { GS_FACE, SR_FACE } from '../assets/character/index.js';
import { GS_CHARACTERS } from '../model/miao/characters.js';

const prefix = '^[/!！#＃]';
const estimateRule = (aliases: string, currency: string) => new RegExp(
    prefix +
      '(?:(?:' +
      aliases +
      ')?(?:更新|刷新)?(?<version>\\d{1,2}\\.\\d{1,2})?' +
      currency +
      '|(?:' +
      aliases +
      '))' +
      '(?<estimate>预估|预期|盘点)(?:\\s*来源(?<post>\\d{1,15}|列表))?(?:\\s*第(?<page>\\d{1,3})页)?$',
    'i'
  );
const both = '原神|星铁';
const all = '原神|星铁|绝区零';
const pageSuffix = String.raw`(?:\s+第[1-9]\d?页)?`;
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
const srNames = names([...SR_FACE, ...Object.keys(srGuideAliases)]);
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
const guideSuffix =
  /(?<section>资料|天赋|技能|行迹|命座|命之座|星魂|升级材料|剩余缺口(?<progress>(?:\s+[\d+，, 到至\t]{1,60})?)|材料缺口|全行迹缺口|全行迹材料|养成材料|素材|材料)/;

const pullPool = /(?:抽卡|抽奖|(?:联动)?(?:角色|武器|光锥)(?:联动)?|常驻|集录|up)池?/.source;
const pullPage = /(?:\s*第\d{1,4}页)?/.source;

export const miaoRouteRules = {
  panelCover: new RegExp(
    prefix +
      '(?<scope>原神|星铁)(?:(?=(?:上传|添加|管理).+面板图$)|(?=(?:切换|删除).+面板图[1-6](?: [a-f0-9]{16})?$)|(?=(?:确认删除|取消删除).+面板图[1-6] [a-f0-9]{16}$)|(?!(?:上传|添加|切换|删除|取消删除|确认删除))(?=.+面板图列表$))(?<op>上传|添加|管理|切换|删除|取消删除|确认删除)?(?<role>' +
      characters +
      ')面板图(?:列表|(?<slot>[1-6])(?: (?<id>[a-f0-9]{16}))?)?$'
  ),
  roleAlias: new RegExp(
    String.raw`^[/!！#＃*](?!(?:原神|星铁|喵喵)?查看)(?:(?:星铁|原神)?喵喵别名(?:原神|星铁|崩铁)?(?:设置|删除|列表|帮助)?(?:\s+.{1,160})?|` +
      String.raw`(?:星铁|原神)?(?:(?:设置|配置)\S{1,32}(?:别名|昵称)(?:\s+.{1,160})?|删除(?:别名|昵称)\s*\S{1,32}|(?!查看|喵喵)\S{1,32}(?:别名|昵称)(?:\s+第\d{1,3}页)?))$`
  ),
  zzzShowcase: new RegExp(
    String.raw`^[/!！#＃](?:绝区零|zzz)(?:(?<list>公开展柜|更新展柜面板|刷新展柜面板|展柜面板)|公开(?<name>[\u3400-\u9fffA-Za-z0-9·&「」-]{1,24}?)` +
      String.raw`(?<kind>面板|驱动盘评分|评分|驱动盘|满层伤害|弱点伤害|失衡伤害|伤害))(?:\s+(?<uid>\d{9,10}))?(?:\s*第(?<page>\d{1,3})页)?$`,
    'i'
  ),
  zzzBatch: new RegExp(
    String.raw`^[/!！#＃](?:绝区零|zzz)(?<public>公开)?(?<names>[\u3400-\u9fffA-Za-z0-9·&「」-]{1,24}` +
      String.raw`(?:[ 、,，]{1,4}[\u3400-\u9fffA-Za-z0-9·&「」-]{1,24}){1,11})面板(?<force>刷新|更新)?(?:\s+(?<uid>\d{9,10}))?$`,
    'i'
  ),
  zzzPanel: new RegExp(
    String.raw`^[/!！#＃](?:绝区零|zzz)(?!公开|(?:更新|刷新)?展柜面板)(?:(?<list>面板列表|面板展柜|展柜|更新面板|刷新面板|面板更新|面板刷新)|` +
      String.raw`(?<name>[\u3400-\u9fffA-Za-z0-9·&「」-]{1,24}?)(?<kind>面板|驱动盘评分|评分|驱动盘|满层伤害|弱点伤害|失衡伤害|伤害)(?<force>刷新|更新)?)(?:\s*第` +
      String.raw`(?<page>\d{1,3})页)?$`,
    'i'
  ),
  zzzSkill: new RegExp(
    String.raw`^[/!！#＃](?:绝区零|zzz)(?<name>[\u3400-\u9fffA-Za-z0-9·&「」-]{1,24}?)(?<boost>潜能)?(?<kind>意象影画|意象|影画|命座|天赋|技能)(?:\s*` +
      String.raw`(?<levels>[\dA-Fa-f]{1,2}(?:[.\s]+[\dA-Fa-f]{1,2}){0,5}))?(?:\s+第(?<page>\d{1,2})页)?$`,
    'i'
  ),
  gsRoleGuide: new RegExp(
    prefix +
      '(?:原神|喵喵)?(?:攻略(?:帮助|说明)?|设置(?<setting>默认攻略|所有攻略显示个数)(?<value>[1-7]|all)|' +
      '(?<force>刷新|更新)?(?<name>' +
      gsNames +
      ')攻略(?<source>[1-7]|all)?(?:\\s*第(?<page>\\d{1,3})页)?)$',
    'i'
  ),
  zzzGuide: new RegExp(
    String.raw`^[/!！#＃]绝区零(?:设置(?<setting>默认攻略|所有攻略显示个数)(?<value>\d{1,2}|all)|攻略(?:帮助|说明)|(?<force>更新|刷新)?` +
      String.raw`(?<name>[\u3400-\u9fffA-Za-z0-9·&「」-]{1,24})攻略(?<source>\d{1,2}|all)?(?:\s+第(?<page>\d{1,3})页)?)$`,
    'i'
  ),
  poolHistory: new RegExp(
    prefix +
      '(?:(?<source>原神|星铁)?[vV]?(?<version>\\d{1,2}\\.\\d{1,2})(?<half>上半|中场|下半)?卡池|' +
      '(?<game>原神|星铁)(?<term>[\\p{L}\\p{N}·•. &「」()（）★！!，、_-]{0,32}?)(?<action>卡池历史|复刻记录|卡池详情|卡池详细|卡池帮助)|' +
      '星铁(?<sr>(?!(?:当前|当期|本期|下期|我的|个人)卡池)[\\p{L}\\p{N}·•. &「」()（）★！!，、_-]{0,32})卡池)(?:\\s*第\\d{1,3}页)?$',
    'u'
  ),
  zzzPools: new RegExp(
    prefix +
      String.raw`绝区零(?:([vV]?\d{1,2}\.\d{1,2}(?:上半|下半|上下半)?)卡池|` +
      String.raw`([\u3400-\u9fffA-Za-z0-9Ⅰ-Ⅻ·.「」&-]{0,24}?)((?:复刻|卡池)(?:记录|历史|统计)))(?:\s+第(\d{1,3})页)?$`
  ),
  exploreRank: /^[/!！#＃]原神(宝箱|成就)(提交排名|退出排名|排名|排行)$/,
  zzzRank: new RegExp(
    prefix +
      '(?:绝区零|zzz)(式舆(?:防卫战)?|深渊|防卫战?|危局(?:强袭战)?|强袭战?|(?:危局(?:强袭战)?|强袭战?)?绝境|绝境(?:危局(?:强袭战)?|强袭战?)|' +
      '拟境(?:湮灭战)?|湮灭战?|临界(?:推演)?|推演|启幕(?:编演)?|编演|爬塔(?:S[1-4])?|鏖战)(提交排名|退出排名|排名榜?|排行榜?)$',
    'i'
  ),
  quiz: new RegExp(
    prefix +
      '(原神|星铁|喵喵|(?=猜生日贺图))((?:中|日|英|韩)?猜语音|猜生日贺图|情报猜角色|情报作答(?: +[^@\\r\\n]{1,32})?|' +
      '(?:猜角色排名[日周月年]?|猜角色帮助|多语言猜角色|(?:天赋|技能|命座|星魂|生日|中配|日配|资料|料理)?猜角色(?:简单|普通|困难)?' +
      '(?: +[\\u3400-\\u9fff0-9· ]{1,24})?|猜角色提示[123]?|看答案|结束猜角色|答题))(?:\\s+([A-Fa-f]))?(?:\\s+@([a-f0-9]{8}))?$'
  ),
  domains: /^[/!！#＃](?:喵喵(?:原神)?|原神)查看(?:副本|圣遗物)别名(?:\s*第?\d{1,3}页?)?$/,
  simulator: /^[/!！#＃](?:喵喵(?:原神)?|原神)(刷副本|刷圣遗物|一键强化圣遗物|强化圣遗物|查看上次圣遗物)(?:\s+([^\r\n]{1,42}))?$/,
  enemyValues: /^[/!！#＃](?:(?:原神|喵喵)敌人属性|(?:原神|喵喵)?原魔(?=.*(?:生命值|攻击力)))([^\r\n]{0,100})$/,
  archive:
    /^[/!！#＃](?:喵喵)?(星铁|原神)(故事全文|角色故事|书籍检索|书籍全文|书籍|阅读物|敌人图鉴|成就缺项|成就标记|成就导入|成就取消)(?:\s+([^\r\n]{1,1500}))?$/,
  filterHelp: /^[/!！#＃](?:喵喵(?:原神|星铁)?|原神|星铁)?角色筛选(?:帮助|说明)$/,
  personalMaterials: /^[/!！#＃]喵喵(?:更新本人面板|本人面板|我的(?:今日|明日)(?:素材|材料)|(?:今日|明日)?天赋分布)(?:\s*第\d{1,3}页)?$/,
  library: /^[/!！#＃](?:喵喵(原神|星铁)?|(原神|星铁))(角色筛选|材料反查|角色对比|文本检索|声优查询|生日查询)(?:\s+([^\r\n]{1,80}))?$/,
  installMaterials: new RegExp(
    '^[/!！#＃](?:喵喵|miao)(?:素材(?:状态)?|(?:安装|更新|检查|修复|卸载|缺失)素材\\s*' +
      '(?:(?:原神|星铁|绝区零|崩坏3|崩三|崩3|星布谷地|未定事件簿|因缘精灵|崩坏学园2|崩坏2)(?:角色|装备|材料|高清[1-8]?|资讯|七圣召唤|友邻|图鉴|圣痕|武器)?' +
      '|原神头像|星铁头像|星铁图标|原神圣遗物|星铁遗器|绝区零驱动盘|公共图标|全部|gs|sr|zzz|icons)?)$'
  ),
  help: /^[/!！#＃](喵喵|miao)((?:面板|资料|社区|管理|完整)?帮助|菜单|menu|help|模块)$/,
  voice: characterQuery(/(?<language>[中日英韩][文语])?语音(?<list>列表)?(?:\s+(?<query>[^\r\n]{1,36}?))?(?:\s+第(?<page>\d{1,3})页)?/, {
    before: /(?<langPrefix>[中日英韩][文语])?/
  }),
  rotation:
    /^[!！/#＃](原神|星铁|喵喵)(队伍伤害(?:过程|详情|全图|帮助)?|历史队伍伤害(?:DPS|总伤害?|(?<=星铁历史队伍伤害)效率)?|(?:确认)?清除队伍伤害)(?:\s+([^\r\n]{1,450}))?$/i,
  gearSnapshot: new RegExp(
    prefix +
      '(?:原神|喵喵)?' +
      '(?<op>(?:保存|创建|新建)(?:装备|配装)?快照|(?:配装|装备)?快照(?:列表|查看|对比|面板|伤害|圣遗物)|(?:配装|装备)快照|' +
      '(?:查看|对比|还原)(?:装备|配装)?快照|(?:删除|移除|清除)(?:全部)?(?:配装|装备)?快照|确认删除快照|确认覆盖快照|取消快照操作)' +
      String.raw`(?:\s*(?<args>[^\r\n]{1,96}))?$`
  ),
  profileBackup:
    /^[/!！#＃](喵喵|星铁|原神)(?:(取消备份操作 [a-f0-9]{12}|备份管理|备份面板|恢复面板|确认恢复面板 [a-f0-9]{12}|删除面板备份|确认删除面板备份 [a-f0-9]{12})|(面板备份|面板变化|备份配装)(?:\s+第(\d{1,2})页)?)$/,
  enemyLevel: /^[/!！#＃](?:原神|喵喵)?(?:敌人|怪物)等级\s*(?<value>\d{1,4}|重置|默认)?$/,
  profileList: query(/(?:面板(?:列表)?|(?<refresh>更新面板(?:列表)?|面板更新|全部面板更新|更新全部面板|获取游戏角色详情))/, both, uid + pageSuffix),
  panelHelp: /^[/!！#＃](?!喵喵面板帮助$)(?:原神|星铁|喵喵)?(?:角色|换|更换)?面[板版]帮助$/,
  srDragon: characterQuery(/\s*(?<stance>(?:星魂)?(?:套装)?(?:光锥)?)护盾(?:\s+同袍攻击(?<comrade>[1-9]\d{0,4})(?!\d))?/, {
    games: '星铁',
    roster: '丹恒[·•]腾荒',
    tail: uid
  }),
  srShield: characterQuery(/\s*(?<stance>(?:星魂)?(?:套装)?(?:光锥)?)护盾/, { games: '星铁', roster: '三月七|杰帕德|砂金|(?:星|穹|开拓者)·存护', tail: uid }),
  srMatrix: characterQuery(/\s*(?<stance>(?:星魂)?(?:光锥)?)减伤/, { games: '星铁', roster: '符玄', tail: uid }),
  srSupport: characterQuery(/\s*(?<version>强化|基础版)?(?<stance>(?:星魂)?(?:套装)?(?:光锥)?)辅助(?:效果)?/, {
    games: '星铁',
    roster: '(?:花火|驭空|艾丝妲|布洛妮娅|停云|寒鸦|星期日|知更鸟|刻律德菈|缇宝|阮[·•]?梅|(?:星|穹|开拓者)·同谐)',
    tail: uid
  }),
  srHealing: characterQuery(
    /\s*(?<version>强化|基础版)?(?<careSoul>星魂)?(?<careCone>光锥)?(?:治疗量?|奶量)(?:\s*(?:目标生命(?<targetHp>[1-9]\d{0,5})|记录治疗量?(?<recorded>[1-9]\d{0,5}))(?!\d))?/,
    { games: '星铁', roster: '(?:罗刹|娜塔莎|加拉赫|灵砂|白露|玲可|藿藿|风堇|真珠)', tail: uid }
  ),
  srWeaponDetail: characterQuery(/\s*武器(?<index>\d{1,3}(?!\d))?/, { games: '星铁', roster: srNames, tail: uid }),
  weaponCompare: characterQuery(/\s*武器(?:对比|比较)?(?<index>\d{1,3}(?!\d))?(?:\s+第(?<page>\d{1,2})页)?/, { ...gsOnly, tail: uid }),
  gearChange: characterQuery(/\s*(?:面板|详情|圣遗物|遗器|伤害)?\s*换(?<changes>(?:(?!\d{3})[^\r\n]){2,90}?)/, { tail: uid }),
  profileDetail: characterQuery(
    new RegExp(
      String.raw`\s*(?:详细|面[板版]|详情|面板详情|(?<version>强化|基础版)?` +
        String.raw`(?<stance>开E|低血蒸发|低血融化|低血|蒸发|融化|(?:忆灵|星魂|(?:星魂)?(?:套装|队伍易伤后?|烬煨[1-9]层|满层结界|终结技后|吞火[1-4]层|再现加速|再现))(?:光锥)?|光锥)?伤害` +
        String.raw`(?<index>\d{1,3}(?!\d))?(?:\s+(?<team>${dotPattern}|(?:钟离)?(?:夜兰)?万叶(?:\d{1,4}精通)?|钟离夜兰|钟离|夜兰))?` +
        String.raw`(?:\s+(?:师父(?<master>${srNames}|(?:星|穹|开拓者)·(?:毁灭|存护|记忆|同谐|欢愉))|累计治疗(?<accumulated>[1-9]\d{0,7})(?!\d)|同袍攻击(?<comrade>[1-9]\d{0,4})(?!\d)|` +
        String.raw`全队非真伤(?<ahaValue>0|[1-9]\d{0,7})\s+目标(?<ahaTargets>[1-5])(?!\d)|` +
        String.raw`记录值(?<cipherValue>0|[1-9]\d{0,7})\s+目标(?<cipherTargets>[123])(?!\d)))?|圣遗物|遗器)`
    ),
    { tail: uid, roster: characters + '|开拓者·(?:毁灭|存护|欢愉|同谐|记忆)|仙舟三月七' }
  ),
  artifactList: query(/(?:圣遗物|遗器)(?:列表|总览)/, both, uid + pageSuffix),
  rankList: characterQuery(/\s*(?:(?<action>提交排名|退出排名|刷新排名(?:第\d{1,3}页)?)|(?<metric>分|评分|圣遗物|遗器|双爆|双暴|ACE)?\s*(?:排名|排行)榜?)/),
  groupTop: characterQuery(null, { before: /(?:群内|群)?(?:最强|最高|极限|第一)\s*/ }),
  rankAdmin: /^[/!！#＃]喵喵排名(?:(开启|关闭|重置)|(确认重置|取消重置) ([a-f0-9]{20}))$/,
  srGuide: characterQuery(guideSuffix, { games: '星铁', roster: srNames }),
  updateMaterial: characterQuery(/(?:材料|素材)/, { before: /(?<force>更新|刷新)/ }),
  materialGuide: characterQuery(/(?:突破(?:材料|素材)?(?:攻略)?|培养(?:攻略)?|(?:材料|素材)攻略)(?<source>all|[1-3])?(?:\s*第(?<page>\d{1,3})页)?/, {
    before: /(?<force>刷新|更新)?/
  }),
  theaterStage:
    /^[/!！#＃](?:原神|喵喵)?(?<month>20\d{4}|上期|本期)?(?:幻想真境剧诗|真境剧诗|剧诗|幻想)(?:(?:舞台|敌人|首领|怪物)(?:一览|资料|列表)?|阵容分析(?:\s*第(?<page>\d{1,2})页)?)$/,
  growthPrefix: /^[/!！#＃](?:原神|喵喵)?(?:养成|培养)计算\s*(?<input>[^\r\n]{0,80})$/,
  srPromotion: characterQuery(/\s*晋阶预算(?<args>[\d\s，,到至+]*)/, { games: '星铁', roster: srNames }),
  growth: characterQuery(/\s*(?:养成计算|养成|计算)(?<args>[\d\s，,到至+]*)/),
  growthHelp: new RegExp(prefix + '(?:喵喵|原神|星铁)?角色(?:养成计算|养成|计算)$'),
  charWiki: characterQuery(/(?<section>资料|天赋|技能|命座|命之座|配装统计|武器使用率|圣遗物使用率)/, gsOnly),
  rerun: new RegExp(
    prefix +
      '(?:(?<rankGame>原神|星铁|喵喵)?未复刻(?<rankStar>[四五45]星)?(?<rankKind>角色|武器|光锥)?(?<include>含常驻)?|' +
      '星铁(?<star>[四五45]星)?(?<kind>角色|光锥)?复刻统计|' +
      '(?<lookupGame>原神|喵喵|星铁)(?<item>[\\p{L}\\p{N}·•. &「」()（）★！!，、_-]{1,32}?)(?:复刻间隔|复刻|[uU][pP])|' +
      '星铁(?<srItem>[\\p{L}\\p{N}·•. &「」()（）★！!，、_-]{1,32}?)复刻统计|' +
      '(?<gsItem>' +
      gsNames +
      ')(?:复刻间隔|复刻|[uU][pP]))(?:\\s*第\\d{1,3}页)?$',
    'u'
  ),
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
  zzzGacha: new RegExp(
    String.raw`^[/!！#＃](?:绝区零|zzz)(?:(?:获取)?(?:抽卡|调频)(?:帮助|链接)|(?:刷新|更新)(?:抽卡|调频)(?:链接|记录)?|` +
      String.raw`(?:出金分布|(?:独家重映|音擎回响|独家|音擎|常驻|邦布|代理人|角色|抽卡|调频)(?:频段|池)?(?:记录|分析|统计|出金分布))(?:\s*第\d{1,4}页)?)$`,
    'i'
  ),
  gachaSync: new RegExp(
    prefix +
      '(?:(?<game>原神|星铁|喵喵)(?:(?:更新|刷新|导入|导出|校验|全量同步)(?:抽卡|祈愿|跃迁)(?:记录|历史)|抽卡导入帮助(?:安卓|苹果|电脑)?)|(?:获取|更新)(?:提瓦特)?小助手(?:抽卡|祈愿)?(?:记录|历史))' +
      String.raw`\s*(?<payload>https?:\S+|[\[{][\s\S]*)?$`,
    'i'
  ),
  gachaLink: /^https:\/\/(?:[\w-]+\.)*(?:mihoyo\.com|hoyoverse\.com)\/[^?#\s]*(?:gacha|warp)[^?#\s]*\?(?=[^\s#]*\bauthkey=)\S+$/i,
  gachaDetail: query(new RegExp('(?:(?:' + pullPool + ')?(?:四星分析|全部记录|出金分布)|跃迁分析|祈愿分析|' + pullPool + '(?:记录|祈愿|分析))' + pullPage)),
  gachaStat: query(
    new RegExp('(?:' + /(?:\d{1,2}\.\d{1,2}(?:上半|下半|中场)?)?版本池?统计/.source + pullPage + '|(?!角色统计$)(?:全部池?|' + pullPool + ')统计)')
  ),
  tarotExchange: new RegExp(
    prefix +
      '(?:原神|喵喵)?(?:圣牌|(?:月谕|月喻|越狱|幻想|幻境|剧诗|幻想真境剧诗)(?:圣牌|卡片|卡牌|塔罗牌|card|tarot))' +
      String.raw`(?:(?<leave>退出交换|撤回交换)|(?:交换|互换|换牌)(?:(?!\s*第\d+页$)\s*(?<offer>[^\r\n]{1,32}?))?(?:\s+第(?<page>\d{1,3})页)?)$`,
    'i'
  ),
  constellationRates: /^[!！/#＃](?:原神(?:喵喵)?|喵喵)?角色(?:命(?:之)?座分布|[零一二三四五六满0-6]命(?:分布|统计|持有率?)?)(?:\s*第\d{1,3}页)?$/,
  roleSample: characterQuery(/(?:社区统计|使用率对比)/, gsOnly),
  abyssStat: query(/角色(?:持有率?(?:分布|统计)?|命(?:之)?座(?:统计)?)(?:\s*第\d{1,3}页)?/, '原神'),
  teamLane: new RegExp(
    prefix + '(?:原神|喵喵)?(?:(?:刷新)?我的)?(?:深渊(?<half>上半|下半)|(?:幽境危战|幽境|危战)第?(?<lane>[一二三123])路)配队' + String.raw`(?:\s*第\d{1,3}页)?$`
  ),
  abyssTeams: /^[!！/#＃](?:原神|喵喵)?(?:(?:刷新)?我的)?(?:深渊(?:配队|组队|配对)|(?:幽境危战|幽境|危战)(?:配队|配对))$/,
  abyssUsage: new RegExp(
    prefix +
      '(?:原神(?:喵喵)?|喵喵)?(?:深渊(?:第?(?:9|10|11|12|九|十|十一|十二)层)?(?:角色)?(?:使用率变化|(?:出场|使用)率?(?:统计)?)' +
      '|(?:幽境危战|幽境|危战)(?:(?:第|难度)?(?:5&6|5和6|五和六|五|六|5|6)层?)?(?:角色)?(?:使用率变化|持有率|平均命座|命座统计|(?:出场|使用)率?(?:统计)?))(?:\\s*第\\d{1,3}页)?$'
  ),
  avatarWife: query(
    /(?<relation>老婆|媳妇|妻子|娘子|宝贝|老公|丈夫|夫君|郎君|死鬼|女朋友|女友|女神|女王|女票|男朋友|男友|男神|男票|女儿|闺女|小宝贝|儿子|犬子)(?:照片|相片|图片|写真|图像|卡片)?/,
    all
  ),
  equipmentGrowth: query(/(?<term>.{1,40}?)(?<kind>武器|光锥)(?:养成计算|养成|计算)(?<levels>[\d+到至，,\s]*)/),
  signature: characterQuery(/专武(?<action>图鉴|(?:养成计算|养成|计算)[\d+到至，,\s]*)?/),
  equipmentAlias: /^[!！/#＃](?:原神查看武器别名|星铁查看光锥别名)(?:\s+(?<term>.{1,38}?))?(?:\s+第(?<page>\d{1,3})页)?$/,
  weaponWiki: query(/(?:(?<weapon>.{1,40}?)(?:武器|光锥|圣遗物|套装)(?:详情|图鉴|说明|介绍)|(?:查看装备|装备查询)\s*(?<lookup>.{0,40}))/),
  charMaterial: characterQuery(/(?<section>升级材料|素材|材料)/, gsOnly),
  version: /^[/!！#＃](喵喵|miao)(版本|version)$/,
  admin: /^[/!！#＃]喵喵(?:(?:面板|排行|排名|系统|profile|rank|sys)?设置|更新日志|面板诊断|清除(?:原神|星铁)面板缓存)$/,
  atlas: characterQuery(/图鉴/),
  gsEstimate: estimateRule('原神|喵喵', '原石'),
  srEstimate: estimateRule('星铁|崩铁|星穹铁道', '星琼'),
  zzzEstimate: estimateRule('绝区零|zzz', '菲林'),
  bh3Estimate: estimateRule('崩三|崩坏三|崩坏3|bh3', '水晶'),
  gsAbyssGuide: new RegExp(
    String.raw`^[/!！#＃](?:原神|喵喵)?(?:更新|刷新)?(?<version>\d{1,2}\.\d{1,2})(?:深渊|深境螺旋)攻略(?<source>[1-4])?(?:\s*来源` +
      String.raw`(?<post>\d{1,15}|列表))?(?:\s*第(?<page>\d{1,3})页)?$`
  ),
  gsRoute: new RegExp(
    String.raw`^[/!！#＃](?:(?:原神|喵喵)(?:刷新|更新)?|(?!(?:星铁|星穹铁道|崩铁|绝区零|zzz|米游社|崩坏|星布|崩三|bh3|bbb|崩3|米哈游|原神|喵喵)))` +
      String.raw`(?<name>[\u3400-\u9fffA-Za-z0-9·「」-]{1,24}?)(?<kind>(?:突破|培养|养成)(?:素材|材料)?收集|采集路线|讨伐路线|收集路线|采集|讨伐|收集)(?:\s*来源` +
      String.raw`(?<post>\d{1,15}|列表))?(?:\s*第(?<page>\d{1,3})页)?$`,
    'i'
  ),
  gallery: /^[/!！#＃]喵喵(原神|星铁)(角色图|授权投稿|审核投稿|通过投稿|拒绝投稿|撤回投稿|查看原图|下架投稿)\s+([^\s/]{1,20})(?:\s+([a-f0-9]{12}))?$/,
  recipe: /^[/!！#＃]喵喵(食物图鉴|家具预算|摹本预算|摹本摆设)\s+([^\s/]{1,50})(?:\s+([1-9]\d{0,2}))?(?:\s+第(\d{1,3})页)?$/,
  trialPull: /^[/!！#＃]喵喵(原神|星铁)模拟(角色|武器|光锥)(单抽|十连|记录|定轨|取消定轨|切换)(?:\s+([^\s/]{1,32}))?$/,
  mapManage: /^[/!！#＃]喵喵(查看|清理|确认清理)地图缓存\s+([^\s/]{1,30})$/,
  growthGuide: /^[/!！#＃]喵喵养成帮助$/,
  reload: /^[/!！#＃]喵喵重载(原神|星铁)面板(?: (\d{9,10}) 第\d{1,2}页)?$/,
  genShenMap: query(/(?:刷新|更新)?(?<resource>.+?)在(?:哪|那)里?/, '原神')
} as const;

export const planetRule =
  /^[/!！#＃](?:喵喵)?星布(?:谷地)?(喵喵帮助|保存快照|成长记录|成长对比|周报|提交排名|退出排名|(?:房屋|露卡树|居邻|收藏|图鉴|入住)排[名行]榜?)$/;
