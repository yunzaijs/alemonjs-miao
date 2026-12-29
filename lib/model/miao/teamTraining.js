import { GS_CHARACTER_DATA } from '../../assets/gs/character/index.js';
import * as mhy from 'alemonjs-mhy';
import { cardAvatars } from './cardData.js';

const keys = ['a', 'e', 'q'];
function originalTalents(row) {
    const meta = GS_CHARACTER_DATA[row.name];
    const bySlot = new Map();
    const active = row.skills;
    for (const [i, s] of active.entries()) {
        const slot = (s.id ? meta?.talentId?.[s.id] : undefined) ?? keys[i];
        if (!slot || !Number.isInteger(s.level) || !s.level || s.level < 1 || s.level > 15 || bySlot.has(slot)) {
            continue;
        }
        const threshold = meta?.talentCons?.[slot];
        if (row.boosted && (row.rank === undefined || (row.rank >= 3 && threshold === undefined))) {
            continue;
        }
        const bonus = row.boosted && threshold && row.rank !== undefined && row.rank >= threshold ? 3 : 0;
        const original = s.level - bonus;
        if (original >= 1 && original <= 10) {
            bySlot.set(slot, original);
        }
    }
    if (bySlot.size !== 3) {
        return;
    }
    return keys.map(k => bySlot.get(k));
}
async function teamRoster(userId, refresh) {
    const read = Reflect.get(mhy, 'readGenshinTraining');
    if (typeof read === 'function') {
        const data = await read(userId, refresh);
        if (typeof data === 'string') {
            return data;
        }
        return data.map(r => ({ name: r.name, level: r.level, weapon: { level: r.weaponLevel }, talents: originalTalents(r) }));
    }
    const reply = await mhy.queryMihoyoApi({ userId, game: 'gs', api: 'character', body: {}, refresh });
    if (!reply.success) {
        return reply.message ?? '请先绑定角色。';
    }
    return cardAvatars('gs', reply.data);
}

export { originalTalents, teamRoster };
