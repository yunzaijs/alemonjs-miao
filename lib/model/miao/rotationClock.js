// src/model/miao/rotationClock.ts
const costs = {
	10000046: [
		16,
		15,
		60
	],
	10000060: [
		10,
		18,
		70
	],
	10000030: [
		12,
		12,
		40
	],
	10000047: [
		6,
		15,
		60
	],
	10000025: [
		21,
		20,
		80
	],
	10000037: [
		10,
		15,
		60
	],
	10000052: [
		10,
		18,
		90
	],
	10000002: [
		10,
		20,
		80
	],
	10000016: [
		10,
		12,
		40
	],
	10000042: [
		7.5,
		12,
		40
	],
	10000023: [
		12,
		20,
		80
	]
};
function rotationClock(gap) {
	const ready = /* @__PURE__ */ new Map(), energy = /* @__PURE__ */ new Map(), expires = /* @__PURE__ */ new Map();
	let next = 0;
	return (id, name, slot, title, times, gain, assist, requested) => {
		const spec = costs[id];
		if (!spec) return name + " 暂无基础冷却表。";
		const [skill, burst, cost] = spec;
		const key = id + slot;
		const cd = slot === "q" ? burst : slot === "e" ? id === 10000047 && title.includes("长按") ? 9 : skill : 0;
		const earliest = Math.max(next, ready.get(key) ?? 0);
		const tick = requested === void 0 ? earliest : Math.round(requested * 100);
		if (tick < earliest) return name + " 当前动作最早可在 " + earliest / 100 + " 秒执行。";
		const end = tick + gap * times;
		const amount = Math.min(cost, (energy.get(id) ?? cost) + gain);
		if (slot === "q" && amount < cost) return name + " 还需 " + (cost - amount) + " 点元素能量，请在动作末尾补充已知回能。";
		for (const ally of assist) {
			if (ally === "万叶") return "自动排轴暂不能确认扩散元素，请改用手动指定联动。";
			if ((expires.get(ally) ?? 0) <= end - gap) return ally + " 增益未开启或已在本步结束前失效。";
		}
		if (id === 10000060 && slot === "q") expires.set("夜兰", tick + 1500);
		if (id === 10000030 && slot === "e") expires.set("钟离", tick + 2e3);
		energy.set(id, slot === "q" ? 0 : amount);
		ready.set(key, tick + cd * 100);
		next = end;
		return {
			at: tick / 100,
			end: end / 100,
			detail: slot === "q" ? "消耗 " + cost + " 能量 · 冷却 " + cd + "s" : (cd ? "冷却 " + cd + "s · " : "") + "能量 " + amount + "/" + cost
		};
	};
}

export { rotationClock };