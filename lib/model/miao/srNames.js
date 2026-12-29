const aliases = {
    三月七: '三月七 (冰)',
    三月七·巡猎: '三月七 (虚数)',
    开拓者·毁灭: '开拓者 (物理)',
    开拓者·存护: '开拓者 (火)',
    开拓者·同谐: '开拓者 (同谐)',
    开拓者·欢愉: '开拓者 (欢愉)',
    开拓者·记忆: '开拓者 (记忆)'
};
const reverse = new Map(Object.entries(aliases).map(([name, key]) => [key, name]));
const srGuideAliases = {
    丹恒·腾荒: '丹恒•腾荒',
    丹恒·饮月: '丹恒•饮月',
    阮梅: '阮•梅',
    阮·梅: '阮•梅',
    千冶·刃: '千冶•刃',
    姬子·启行: '姬子•启行',
    银狼LV999: '银狼LV.999',
    砂金·戏浪: '砂金•戏浪',
    知更鸟·晴歌: '知更鸟•晴歌'
};
function srTableName(name) {
    if (Object.hasOwn(srGuideAliases, name)) {
        return srGuideAliases[name];
    }
    if (name === '仙舟三月七') {
        return aliases['三月七·巡猎'];
    }
    const key = name.replace(/^(星|穹)·/, '开拓者·');
    return Object.hasOwn(aliases, key) ? aliases[key] : name;
}
function srArtName(name) {
    const label = reverse.get(srTableName(name)) ?? name;
    return label === '三月七·巡猎' ? '仙舟三月七' : label;
}

export { srArtName, srGuideAliases, srTableName };
