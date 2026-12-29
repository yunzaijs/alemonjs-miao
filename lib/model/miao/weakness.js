import { breakBase } from './damageTables.js';
import { breakStats } from './srEffects.js';

function healingBreak(actor, soul) {
    if (actor.id === 1301 && soul >= 6) {
        return 0.2;
    }
    const qi = (actor.talent?.q ?? 0) - 1;
    return actor.id === 1222 && soul >= 2 && Number.isInteger(qi) && qi >= 0 && qi < 15 ? 0.4 : 0;
}
function weaknessState(actor, spec, sets, soul) {
    const be = actor.combat?.break_dmg;
    const base = breakBase[actor.level - 1];
    if (be === undefined || !Number.isFinite(be) || be < 0 || !base) {
        return;
    }
    const duel = spec.kind === 'physical';
    const extra = spec.kind === 'ice' ? (actor.plumTrace ? 0.2 : 0) + (soul >= 4 ? 1 : 0) : duel ? (soul >= 2 ? 0.3 : 0) : healingBreak(actor, soul);
    const stats = breakStats(actor, be + extra, sets);
    const ignore = Math.min(stats.ignore, 0.1);
    const critScale = duel && actor.ghostLoad ? Math.min(3, stats.total) : 0;
    return { ...stats, sets, ignore, extra, base, critScale };
}
function weaknessRows(actor, spec, state, soul, defense, resist, vulnerability) {
    const ti = (actor.passiveLevel ?? 0) - 1, qi = (actor.talent?.q ?? 0) - 1;
    const rows = [];
    const targets = spec.kind === 'physical' ? [2, 10, 16] : [2, 10];
    const base = state.base * (1 + state.total) * defense * resist * (spec.kind === 'ice' ? 1 : 2);
    function add(label, rate, amp = vulnerability) {
        if (!Number.isFinite(rate) || rate <= 0) {
            return;
        }
        rows.push({ label, amounts: targets.map(n => Math.round(((base * (n + 2)) / 4) * rate * (1 + amp))) });
    }
    if (spec.kind === 'physical') {
        spec.pockets.forEach((col, i) => add(i + 1 + ' 层优势口袋', (col[ti] / 100) * (soul >= 6 ? 1.4 : 1)));
    }
    else if (spec.kind === 'ice') {
        add('终结技 · 残梅绽', spec.ult[qi] / 100);
        add('天赋 · 冰击破', (spec.passive[ti] / 100 + (soul >= 6 ? 2 : 0)) * 0.9);
    }
    else if (spec.kind === 'besotted') {
        if (spec.amp[ti] &&
            qi >= 0 &&
            qi < 15 &&
            Number.isInteger(qi) &&
            actor.talent?.a &&
            actor.talent.a > 0 &&
            actor.talent.a <= 9 &&
            Number.isInteger(actor.talent.a)) {
            add('酒花奔涌 · 火击破', 1, vulnerability + spec.amp[ti] / 100);
        }
    }
    else {
        if (spec.amp[qi]) {
            add('终结技 · 火击破', 1, vulnerability + spec.amp[qi] / 100);
        }
    }
    return { ...state, targets, rows };
}

export { healingBreak, weaknessRows, weaknessState };
