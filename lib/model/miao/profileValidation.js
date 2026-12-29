// src/model/miao/profileValidation.ts
function integer(value, min, max) {
	return typeof value === "number" && Number.isSafeInteger(value) && value >= min && value <= max;
}
function validStats(value) {
	return value === void 0 || !!value && typeof value === "object" && !Array.isArray(value) && Object.values(value).every(Number.isFinite);
}
function validPiece(gs, slot, slots, rarity, level, main, subs = []) {
	if (!integer(slot, 1, gs ? 5 : 6) || slots.has(slot) || !integer(rarity, 1, 5)) return false;
	if (!integer(level, 0, gs ? [
		0,
		4,
		4,
		12,
		16,
		20
	][rarity] : 3 * rarity)) return false;
	if (!Array.isArray(subs) || subs.length > 4) return false;
	const keys = /* @__PURE__ */ new Set();
	for (const [i, stat] of [main, ...subs].entries()) {
		const key = gs ? i ? stat?.appendPropId : stat?.mainPropId : stat?.field;
		const value = gs ? stat?.statValue : stat?.value;
		if (typeof key !== "string" || !key.trim() || keys.has(key) || typeof value !== "number" || !Number.isFinite(value) || value <= 0) return false;
		keys.add(key);
	}
	slots.add(slot);
	return true;
}

export { integer, validPiece, validStats };