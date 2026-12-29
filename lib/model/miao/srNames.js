const aliases = {
    三月七: '三月七 (冰)',
    三月七·巡猎: '三月七 (虚数)',
    开拓者·毁灭: '开拓者 (物理)',
    开拓者·存护: '开拓者 (火)',
    开拓者·同谐: '开拓者 (同谐)',
    开拓者·记忆: '开拓者 (记忆)'
};
const reverse = new Map(Object.entries(aliases).map(([name, key]) => [key, name]));
function srTableName(name) {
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

export { srArtName, srTableName };
