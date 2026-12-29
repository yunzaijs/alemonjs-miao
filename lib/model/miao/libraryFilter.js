import statTable from '../../assets/gs/mainStats.json.js';
import { ELEM_CN } from './gsData.js';

const men = new Set([
    '魈 伊法 那维莱特 行秋 赛诺 钟离 五郎 卡维 提纳里 鹿野院平藏 嘉明 枫原万叶 基尼奇 赛索斯 阿贝多',
    '菲林斯 奇偶·男性 艾尔海森 欧洛伦 白术 杜林 林尼 雷泽 神里绫人 叶洛亚 空 莱欧斯利 班尼特 菲米尼',
    '法尔伽 托马 塔利雅 米卡 迪卢克 温迪 流浪者 凯亚 达达利亚 荒泷一斗 重云'
]
    .join(' ')
    .split(' '));
const women = new Set([
    '七七 丝柯克 丽莎 久岐忍 九条裟罗 云堇 伊安珊 伊涅芙 优菈 克洛琳德 八重神子 兹白 凝光 刻晴 北斗',
    '千织 卡齐娜 可莉 哥伦比娅 坎蒂丝 埃洛伊 夏沃蕾 夏洛蒂 多莉 夜兰 奇偶·女性 奈芙尔 妮露 娜维娅',
    '安柏 宵宫 希格雯 希诺宁 恰斯卡 早柚 柯莱 梦见月瑞希 烟绯 爱可菲 爱诺 玛拉妮 玛薇卡 珊瑚宫心海',
    '珐露珊 琳妮特 琴 瑶瑶 瓦雷莎 甘雨 申鹤 砂糖 神里绫华 纳西妲 绮良良 罗莎莉亚 胡桃 艾梅莉埃',
    '芙宁娜 芭芭拉 茜特菈莉 荧 莉奈娅 莫娜 莱依拉 菈乌玛 菲谢尔 蓝砚 诺艾尔 辛焱 迪奥娜 迪希雅 闲云',
    '阿蕾奇诺 雅珂达 雷电将军 香菱'
]
    .join(' ')
    .split(' '));
const books = {
    蒙德: '自由 抗争 诗文',
    璃月: '繁荣 勤劳 黄金',
    稻妻: '浮世 风雅 天光',
    须弥: '诤言 巧思 笃行',
    枫丹: '公平 正义 秩序',
    纳塔: '角逐 焚燔 纷争',
    挪德卡莱: '月光 乐园 浪迹'
};
const overrides = {
    达达利亚: '至冬',
    枫原万叶: '稻妻',
    伊涅芙: '挪德卡莱',
    旅行者: '其他',
    空: '其他',
    荧: '其他',
    埃洛伊: '其他',
    丝柯克: '其他',
    奇偶·男性: '其他',
    奇偶·女性: '其他'
};
const grow = {
    heal: '治疗',
    cdmg: '暴伤',
    defPct: '防御',
    recharge: '充能',
    mastery: '精通',
    hpPct: '生命',
    dmg: '元素伤害',
    atkPct: '攻击',
    cpct: '暴击',
    phy: '物伤'
};
const traits = [
    ['夜魂', /夜魂加持|夜魂值/],
    ['始基力', /始基力/],
    ['芒性', /芒性/],
    ['荒性', /荒性/],
    ['月兆', /月兆祝赐|月兆·满辉|队伍的月兆/],
    ['魔导', /魔女的前夜礼|魔导·秘仪/],
    ['星耀', /星耀祝礼|极星辉域|辉映·星/],
    ['减抗', /抗性降低|降低.{0,15}抗性/],
    ['减防', /防御力降低|降低.{0,15}防御力/]
];
const labels = {
    hp: '生命',
    atk: '攻击',
    def: '防御',
    mastery: '精通',
    cpct: '暴击',
    cdmg: '暴伤',
    heal: '治疗',
    phy: '物伤',
    dmg: '元素',
    recharge: '充能'
};
function mainStats(c) {
    const weights = statTable;
    const slots = weights[['空', '荧'].includes(c.name) ? '旅行者' : c.name] ?? [];
    return slots.map((keys, i) => keys.map(k => (k === 'dmg' && ELEM_CN[c.elem] ? ELEM_CN[c.elem] + '伤' : labels[k]) + ['沙', '杯', '头'][i]));
}
function publicTraits(c) {
    const book = c.materials.talent.split('」')[0].replace('「', '');
    const region = overrides[c.name] ?? Object.keys(books).find(k => books[k].split(' ').includes(book)) ?? '';
    const desc = [...c.talents, ...c.passives]
        .flatMap(x => [x.name, ...x.desc])
        .join('\n')
        .replace(/<[^>]+>/g, '');
    const capabilities = traits.filter(([, pattern]) => pattern.test(desc)).map(([name]) => name);
    const shield = c.talents.some(t => {
        const text = t.desc.join(' ').replace(/<[^>]+>/g, '');
        if (/护盾持续至元素战技施放完毕|举起(?:武器|盾牌).*松开技能/.test(text)) {
            return false;
        }
        return (t.tableNames.some(k => /护盾(?:基础|最大)?吸收量|护盾持续时间/.test(k)) ||
            text
                .split(/[。；]/)
                .some(line => !/结晶反应产生的护盾|护盾庇护下/.test(line) && /(形成|生成|产生|提供|创造|赋予|展开|转化为).{0,22}护盾|形成玉璋护盾/.test(line)));
    });
    if (shield) {
        capabilities.push('护盾');
    }
    if (/(?:队伍|角色|队友|友方)[^。；\n]{0,52}(?:恢复生命值|回复生命值|进行治疗)|治疗(?:队伍|附近|当前场上)/.test(desc)) {
        capabilities.push('治疗');
    }
    return {
        region,
        mains: mainStats(c),
        gender: men.has(c.name) ? '男' : women.has(c.name) ? '女' : '',
        capabilities,
        ascension: grow[c.growAttr.key] ? '突破' + grow[c.growAttr.key] : ''
    };
}
const aliases = {
    属伤杯: '元素杯',
    元素伤杯: '元素杯',
    伤杯: '元素杯',
    增伤杯: '元素杯',
    物理杯: '物伤杯',
    爆伤头: '暴伤头',
    暴击率头: '暴击头',
    双爆头: '双暴头',
    男性: '男',
    女性: '女',
    五星: '5星',
    四星: '4星',
    长枪: '长柄武器',
    枪: '长柄武器',
    长柄: '长柄武器',
    大剑: '双手剑',
    剑: '单手剑',
    奶妈: '治疗',
    盾辅: '护盾',
    突破爆伤: '突破暴伤',
    突破暴击率: '突破暴击',
    月兆祝赐: '月兆'
};
function publicFilter(all, term, resolve = () => undefined) {
    const facets = new Map();
    for (const role of all) {
        const add = (group, value) => {
            if (!value) {
                return;
            }
            const key = value.toLowerCase();
            if (group === 'tag2' && (Object.hasOwn(books, value) || value === '至冬' || value === '其他')) {
                return;
            }
            const item = facets.get(key) ?? { group, matches: new Set() };
            item.matches.add(role);
            facets.set(key, item);
        };
        role.features?.mains.forEach((stats, i) => {
            for (const value of stats) {
                add('主词条' + i, value);
                if (/^[火水风雷草冰岩]伤杯$/.test(value)) {
                    add('主词条1', '元素杯');
                }
                if (value === '暴击头' || value === '暴伤头') {
                    add('主词条2', '双暴头');
                }
            }
        });
        add('名字', role.name);
        add('星级', role.star + '星');
        role.tags.forEach((v, i) => add('tag' + i, v));
        add('地区', role.features?.region);
        add('性别', role.features?.gender);
        add('突破', role.features?.ascension);
        role.features?.capabilities.forEach(x => add(['护盾', '治疗', '减抗', '减防'].includes(x) ? '能力' : '体系', x));
    }
    const groups = new Map();
    const extras = new Map();
    let position = 0;
    const invalid = (word) => ({
        error: '未识别筛选条件「' + word + '」，请用空格分隔，发送角色筛选帮助查看示例。',
        matches: () => false,
        compare: () => 0
    });
    for (const word of term
        .normalize('NFKC')
        .split(/[\s,，、/]+/)
        .filter(Boolean)) {
        const extra = word.startsWith('+');
        const label = extra ? word.slice(1) : word;
        const token = label
            .replace(/属性$/, '')
            .replace(/沙漏$/, '沙')
            .replace(/杯子$/, '杯')
            .replace(/(头冠|冠|帽子?)$/, '头')
            .replace(/^([火水风雷草冰岩])(?:元素伤?|伤)?杯$/, '$1伤杯')
            .toLowerCase();
        const canonical = Object.hasOwn(aliases, token) ? aliases[token] : token;
        const facet = facets.get(canonical) ?? facets.get(resolve(label)?.toLowerCase() ?? '');
        if (!facet || (extra && facet.group !== '名字')) {
            return invalid(word);
        }
        const bucket = extra ? extras : (groups.get(facet.group) ?? new Map());
        facet.matches.forEach(x => {
            if (!bucket.has(x)) {
                bucket.set(x, position);
            }
        });
        if (!extra) {
            groups.set(facet.group, bucket);
        }
        position++;
    }
    const order = [...groups.values()];
    const rank = new Map();
    for (const role of all) {
        const key = order.map(bucket => bucket.get(role) ?? Infinity);
        const extra = extras.get(role);
        if ((key.length || !extras.size) && !key.includes(Infinity)) {
            rank.set(role, key);
        }
        if (extra !== undefined && (!rank.has(role) || extra < key[0])) {
            rank.set(role, [extra]);
        }
    }
    function compare(left, right) {
        const a = rank.get(left) ?? [], b = rank.get(right) ?? [];
        for (let i = 0; i < Math.min(a.length, b.length); i++) {
            if (a[i] !== b[i]) {
                return a[i] - b[i];
            }
        }
        return a.length - b.length;
    }
    return { error: undefined, matches: (role) => rank.has(role), compare };
}

export { publicFilter, publicTraits };
