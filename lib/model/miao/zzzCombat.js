function setEffects(panel) {
    const seen = new Set(), counts = new Map();
    for (const disk of panel.disks) {
        if (!/^[1-6]$/.test(disk.slot) || seen.has(disk.slot)) {
            return null;
        }
        seen.add(disk.slot);
        const name = (disk.name ?? '').replace(/\s*[[【（(][1-6][\]】）)]$/, '').trim();
        counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    const set = [...counts].find(([, v]) => v >= 4)?.[0];
    const amount = set === '啄木鸟电音' ? 27 : set === '激素朋克' ? 25 : set === '河豚电音' ? 15 : 0;
    const base = Number(panel.properties.find(x => x.name === '攻击力')?.base?.replace(/,/g, ''));
    const mastery = Number(panel.properties.find(x => x.name === '异常掌控')?.value);
    const branch = set === '折枝剑歌';
    if ((amount && !(base > 0)) || (branch && !(mastery > 0))) {
        return null;
    }
    const info = branch
        ? '折枝剑歌 · 冻结暴击 +12%' + (mastery >= 115 ? ' · 暴伤 +30%' : '')
        : set === '极地重金属'
            ? '极地重金属 · 冻结后普攻与冲刺 +40%'
            : amount
                ? set + ' · 基础攻击 +' + amount + '%' + (set === '河豚电音' ? ' · 终结技 +20%' : '')
                : set
                    ? set + ' · 未计四件套'
                    : '';
    return {
        info,
        attack: amount ? (base * amount) / 100 : 0,
        crit: branch ? 0.12 : 0,
        cd: branch && mastery >= 115 ? 0.3 : 0,
        boost: (title) => (set === '极地重金属' && /^(普通攻击|冲刺攻击)/.test(title) ? 0.4 : set === '河豚电音' && title.startsWith('终结技') ? 0.2 : 0)
    };
}
function miyabiBuffs(panel) {
    const rank = Number(panel.rank), phase = Number(panel.weapon?.star);
    const ice = panel.properties.find(x => /^(冰属性伤害加成|冰属性伤害提升|冰伤加成|烈霜伤害加成)$/.test(x.name))?.value;
    const engine = panel.weapon?.name === '霰落星殿';
    if (panel.id !== '1091' ||
        !/^[0-6]$/.test(panel.rank) ||
        !ice ||
        !/^\d+(?:\.\d+)?%$/.test(ice) ||
        (engine && (!Number.isInteger(phase) || phase < 1 || phase > 5))) {
        return null;
    }
    const cd = engine ? [50, 57, 65, 72, 80][phase - 1] : 0;
    const bonus = engine ? [40, 46, 52, 58, 64][phase - 1] : 0;
    const info = [
        '名残雪后冰伤 +30% · 面板冰伤 ' + ice,
        '同沐霜雪 · 紊乱后霜月增伤 +60% / 忽略冰抗 30%',
        engine ? '霰落星殿 ' + phase + ' 星双层 · 冰伤 +' + bonus + '% / 暴伤 +' + cd + '%' : '未计音擎被动',
        rank >= 1 ? '霜月每段蓄力忽略防御 12%' : '',
        rank >= 2 ? '暴击 +15% · 风花与反击 +30%' : '',
        rank === 6 ? '霜月 +30%' : ''
    ]
        .filter(Boolean)
        .join(' · ');
    return {
        info,
        crit: rank >= 2 ? 0.15 : 0,
        forHit(title, label) {
            const moon = title.includes('霜月');
            const stage = moon ? ['一段', '二段', '三段'].findIndex(n => label.startsWith(n)) + 1 : 0;
            const boost = 1 + (parseFloat(ice) + 30 + bonus + (moon ? 60 : 0) + ((moon && rank === 6) || (rank >= 2 && /风花|闪避反击/.test(title)) ? 30 : 0)) / 100;
            return { boost, extra: cd / 100, ignore: rank >= 1 ? stage * 0.12 : 0, resist: moon ? 0.3 : 0 };
        }
    };
}

export { miyabiBuffs, setEffects };
