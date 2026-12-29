import { GS_CHARACTER_DATA } from "../../assets/gs/character/index.js";

// src/model/miao/rankGains.ts
function rankGains(actor, current, evaluate) {
	const rail = current.game === "sr";
	const mode = current.stance;
	if (rail && !/^(强化|基础版)?星魂/.test(mode)) return [];
	const thresholds = rail ? void 0 : GS_CHARACTER_DATA[actor.name]?.talentCons;
	if (!rail && (!thresholds || !actor.talent)) return [];
	const levels = rail ? [
		0,
		1,
		2,
		3,
		4,
		5,
		6
	] : [
		0,
		3,
		5
	];
	const reports = levels.map((cons) => {
		if (rail) {
			if (cons === actor.cons) return current;
			return evaluate({
				...actor,
				cons
			}, cons ? mode : mode.replace("星魂", ""));
		}
		if (!cons) return current;
		const talent = { ...actor.talent };
		for (const slot of [
			"a",
			"e",
			"q"
		]) {
			const limit = thresholds?.[slot];
			if (limit && cons >= limit && talent[slot] > 0) {
				if (talent[slot] > 10) return "等级来源不明";
				talent[slot] += 3;
			}
		}
		return evaluate({
			...actor,
			talent
		}, mode);
	});
	return current.rows.flatMap((row, i) => {
		const hits = reports.map((d) => {
			if (typeof d === "string") return null;
			const matches = d.rows.filter((x) => x.slot === row.slot && x.title === row.title);
			return matches.length === 1 && Number.isFinite(matches[0].expected) ? matches[0].expected : null;
		});
		return new Set(hits.filter((v) => v !== null)).size > 1 ? [{
			title: row.title,
			index: i + 1,
			levels,
			hits
		}] : [];
	});
}

export { rankGains };