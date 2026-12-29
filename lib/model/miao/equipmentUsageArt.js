import * as mhy from 'alemonjs-mhy';
import { catalog } from './wiki.js';
import { reportArt } from './report.js';

function setParts(name) {
    return name.split('+').map(s => {
        const match = /^(.+?)([24])$/.exec(s.trim());
        return match ? { name: match[1], label: match[1] + ' ×' + match[2] } : { name: s.trim(), label: s.trim() };
    });
}
async function equipmentUsageArt(record) {
    const [[role], weapons, sets] = await Promise.all([reportArt([record]), catalog(5).catch(() => []), catalog(218).catch(() => [])]);
    const icons = new Map();
    const rows = (items, isSet) => items.map(row => {
        const parts = isSet ? setParts(row.name) : [{ name: row.name, label: row.name }];
        const refs = parts.map(part => {
            const id = (isSet ? 'set:' : 'weapon:') + part.name;
            if (!icons.has(id)) {
                icons.set(id, { name: part.name, icon: (isSet ? sets : weapons).find(x => x.name === part.name)?.icon ?? '' });
            }
            return icons.get(id);
        });
        return { name: parts.map(p => p.label).join(' + '), rate: row.rate, refs };
    });
    const weaponRows = rows(role.weapons, false);
    const setRows = rows(role.sets, true);
    const prepare = Reflect.get(mhy, 'prepareMihoyoIcons');
    if (typeof prepare === 'function') {
        await prepare([...icons.values()].filter(r => r.icon)).catch(() => undefined);
    }
    const local = (items) => items.map(({ name, rate, refs }) => ({ name, rate, icons: refs.map(r => r.icon).filter(icon => icon?.startsWith('data:image/')) }));
    return { ...role, weapons: local(weaponRows), sets: local(setRows) };
}

export { equipmentUsageArt, setParts };
