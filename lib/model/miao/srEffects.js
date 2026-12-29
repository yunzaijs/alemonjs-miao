import { breakBase } from "./damageTables.js";

// src/model/miao/srEffects.ts
const relics = {
	103: "净庭教宗的圣骑士",
	128: "自匿星芒的隐士",
	119: "荡除蠹灾的铁骑",
	307: "盗贼公国塔利亚",
	316: "劫火莲灯铸炼宫",
	330: "亚空异容所"
};
function matchesSlot(actor, pos, id) {
	const parts = (actor.artifacts ?? []).filter((p) => p.pos === pos);
	if (parts.length !== 1) return false;
	const piece = parts[0];
	return piece.setId ? piece.setId === id && (!piece.setName || piece.setName === relics[id]) : piece.setName === relics[id];
}
function shieldSet(actor) {
	if (![
		1304,
		1104,
		1001,
		8003,
		8004,
		1414
	].includes(actor.id)) return;
	const count = (id) => [
		1,
		2,
		3,
		4
	].filter((pos) => matchesSlot(actor, pos, id)).length;
	if (count(103) === 4) return {
		name: relics[103],
		pieces: 4,
		bonus: .2,
		cd: 0
	};
	const n = count(128);
	if (n >= 2) return {
		name: relics[128],
		pieces: n === 4 ? 4 : 2,
		bonus: n === 4 ? .22 : .1,
		cd: n === 4 ? .15 : 0
	};
}
function leverage(def) {
	return Math.min(24, Math.max(0, Math.floor((def - 1600 + 1e-8) / 100))) * .02;
}
function fireSets(actor) {
	if (![
		1310,
		1321,
		1225,
		8005,
		8006,
		1315,
		1303,
		1222,
		1301,
		1214,
		1317
	].includes(actor.id)) return;
	const same = (slots, id) => slots.every((pos) => matchesSlot(actor, pos, id));
	if (actor.id === 1214 && (!actor.loomTrace || !Number.isFinite(actor.combat?.break_dmg) || (actor.combat?.break_dmg ?? -1) < 0)) return;
	const cavalry = actor.id !== 1214 && same([
		1,
		2,
		3,
		4
	], 119);
	const planar = ([
		8005,
		8006,
		1315,
		1303,
		1214,
		1317
	].includes(actor.id) ? [307, 330] : [
		307,
		316,
		330
	]).find((id) => same([5, 6], id));
	if (cavalry || planar) return {
		cavalry,
		planar,
		planarName: planar ? relics[planar] : void 0
	};
}
function breakStats(actor, before, sets, battleSpeed = 0) {
	const speed = actor.combat?.spd;
	const measured = (sets?.planar === 307 || sets?.planar === 330) && speed !== void 0 && Number.isFinite(speed) && speed > 0 ? speed + (sets?.planar === 307 ? battleSpeed : 0) : void 0;
	const planar = sets?.planar === 316 ? .4 : measured !== void 0 && measured >= 145 ? sets?.planar === 307 ? .2 : .18 : 0;
	const total = Number((before + planar).toFixed(8));
	return {
		planar,
		total,
		ignore: sets?.cavalry ? total >= 2.5 ? .25 : total >= 1.5 ? .1 : 0 : 0,
		measured
	};
}
function superBreak(actor, table, soul, sets) {
	const effect = actor.combat?.break_dmg;
	const base = breakBase[actor.level - 1];
	if (effect === void 0 || !Number.isFinite(effect) || effect < 0 || !base) return;
	const fox = !!table.fox, partner = !!table.breakBuff && !fox;
	const boost = table.breakBuff?.[(actor.talent?.[fox ? "e" : "q"] ?? 0) - 1];
	const rank = (table.dahlia ?? table.fox)?.[(actor.passiveLevel ?? 0) - 1];
	if (table.breakBuff && (!boost || fox && !rank)) return;
	const bonus = boost ?? (soul >= 6 ? 1.5 : 0);
	const stats = breakStats(actor, effect + bonus, sets);
	const { total, ignore } = stats;
	const scaledBase = base * (1 + total);
	const scale = partner ? actor.harmonyTraces?.solo ? 1.6 : 1 : fox ? rank : rank ? rank + (soul >= 1 ? .4 : 0) : void 0;
	const efficiency = fox ? soul >= 6 ? 2 : soul >= 1 ? 1.5 : 1 : 1;
	const title = partner ? "伴舞" : fox ? "狐祈" : "共舞者";
	return {
		summary: {
			...stats,
			title,
			sets,
			effect,
			bonus,
			scale,
			previousIgnore: ignore
		},
		ignore,
		total,
		scale,
		hit: (units, follow, defense, resist, amp) => {
			const converted = follow || partner || fox ? (scale ?? 0) * efficiency : 1;
			return scaledBase * units * converted * defense * resist * (1 + amp);
		}
	};
}
function combustion(actor, table, enhanced, attack, sets, extraAmp = 0) {
	const effect = actor.combat?.break_dmg ?? 0;
	const innate = table.burn?.[(actor.talent?.q ?? 0) - 1];
	const amp = innate ? innate + extraAmp : 0;
	const base = breakBase[actor.level - 1];
	if (!Number.isFinite(effect) || effect < 0 || !base || !amp) return;
	const core = actor.fireModules?.core ? Math.floor(Math.max(0, attack - 1800) / 10) * .008 : 0;
	const shift = enhanced && actor.fireModules?.shift ? .25 : 0;
	const { planar, total, ignore, measured } = breakStats(actor, effect + core + shift, sets, table.burnSpeed?.[(actor.talent?.q ?? 0) - 1] ?? 0);
	const tiers = enhanced ? [[1.5, 1], [3, 1.5]] : [[2, .35], [3.6, .5]];
	const active = !!actor.fireModules?.armor;
	const scale = active ? tiers.filter(([min]) => total >= min).at(-1)?.[1] ?? 0 : 0;
	return {
		summary: {
			effect,
			total,
			core,
			shift,
			scale,
			amp,
			active,
			next: active ? tiers.find(([min]) => total < min)?.[0] : void 0,
			sets,
			planar,
			measured,
			ignore
		},
		ignore,
		total,
		scale,
		amp,
		direct: (cost) => Math.min(3.6, total) * (cost === 3 ? 20 : 10),
		superHit: (cost, defense, resist, six = false) => base * (1 + total) * (1 + amp) * cost * (six ? 2 : 1.5) * scale * defense * resist
	};
}
function sparkleBuff(actor, table, enhanced, extraCd = 0, rank = 0) {
	const spec = table.sparkle;
	if (!spec) return;
	const e = (actor.talent?.e ?? 0) - 1, q = (actor.talent?.q ?? 0) - 1, t = (actor.passiveLevel ?? 0) - 1;
	const cd = actor.combat?.crit_dmg;
	const stacks = enhanced ? 4 : 3;
	return {
		stacks,
		turns: enhanced ? 2 : 1,
		points: spec.extra[q] ? (enhanced ? 6 : 4) + (rank >= 4 ? 1 : 0) : void 0,
		label: enhanced ? "目标易伤" : "全队增伤",
		crit: spec.cd[e] && cd !== void 0 ? (cd + extraCd) * (spec.cd[e] + (rank === 6 ? .3 : 0)) + spec.flat[e] : void 0,
		normal: spec.layer[t] ? spec.layer[t] * stacks : void 0,
		ult: spec.layer[t] && spec.extra[q] ? (spec.layer[t] + spec.extra[q]) * stacks : void 0
	};
}

export { breakStats, combustion, fireSets, leverage, shieldSet, sparkleBuff, superBreak };