import pools from '../../assets/character/poolHistory.json.js';

const instant = (value) => Date.parse(value.replace(' ', 'T') + '+08:00');
const poolFields = ['char5', 'char4', 'weapon5', 'weapon4'];
function poolName(game, name) {
    if (game === 'gs' && name === '流浪晚星') {
        return '流浪的晚星';
    }
    if (game === 'sr' && name === '欢迎来的银河城') {
        return '欢迎来到银河城';
    }
    return name;
}
const archives = {};
function poolRecords(game) {
    return (archives[game] ??= pools[game].map(row => ({
        ...row,
        weapon4: row.weapon4.map(name => poolName(game, name)),
        weapon5: row.weapon5.map(name => poolName(game, name))
    })));
}
const first = {};
function firstPool(game) {
    if (!first[game]) {
        const versions = {};
        for (const row of poolRecords(game)) {
            if (!row.mix) {
                for (const name of [...row.char5, ...row.char4]) {
                    versions[name] = row.version;
                }
            }
        }
        first[game] = versions;
    }
    return first[game];
}

export { firstPool, instant, poolFields, poolName, poolRecords };
