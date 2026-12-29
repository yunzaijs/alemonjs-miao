const sources = [
    { id: 1108, name: '桑博', label: '五层风化', slot: 't', layers: 5 },
    { id: 1210, name: '桂乃芬', label: '灼烧', slot: 'e', layers: 1 },
    { id: 1103, name: '希露瓦', label: '触电', slot: 'e', layers: 1 },
    { id: 1109, name: '虎克', label: '灼烧', slot: 'e', layers: 1 },
    { id: 1111, name: '卢卡', label: '裂伤上限', slot: 'e', layers: 1 },
    { id: 1218, name: '椒丘', label: '烬煨', slot: 't', layers: 1 },
    { id: 1307, name: '黑天鹅', label: '奥迹', slot: 't', layers: 1 }
];
const part = sources.map(s => (s.name === '黑天鹅' ? '黑天鹅(?:(?:1|3|7|50)层)?' : s.name)).join('|');
const dotPattern = '(?:' + part + '){1,3}';
const valid = new RegExp('^' + dotPattern + '$');
function teamParts(text) {
    return valid.test(text) ? (text.match(new RegExp(part, 'g')) ?? []) : [];
}
function detonationControls(team, options) {
    const current = teamParts(team);
    const result = [];
    for (const name of options) {
        const selected = current.some(x => x.startsWith(name));
        if (!selected && current.length >= 3) {
            continue;
        }
        const next = selected ? current.filter(x => !x.startsWith(name)) : [...current, name];
        const ordered = sources.flatMap(s => next.filter(x => x.startsWith(s.name)));
        result.push([(selected ? '移除' : '加入') + name, ordered.join('')]);
    }
    if (current.length && team.includes('黑天鹅')) {
        const token = current.find(x => x.startsWith('黑天鹅'));
        if (token) {
            const cycle = ['黑天鹅', '黑天鹅3层', '黑天鹅7层', '黑天鹅50层'];
            const next = cycle[(cycle.indexOf(token === '黑天鹅1层' ? '黑天鹅' : token) + 1) % cycle.length];
            result.push(['奥迹' + (next.slice(3) || '1层'), team.replace(token, next)]);
        }
    }
    if (current.length > 1 || (team && !options.some(n => team.includes(n)))) {
        result.push(['仅自身', '']);
    }
    return result;
}

export { detonationControls, dotPattern, sources, teamParts };
