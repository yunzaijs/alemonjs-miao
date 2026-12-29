import { GS_CHARACTERS } from "./characters.js";

// src/model/miao/growthInventory.ts
async function inventoryForGrowth(d, userId, uid, query) {
	if (d.game !== "gs" || !uid || typeof query !== "function") return;
	const avatarId = Number(Object.keys(GS_CHARACTERS).find((id) => GS_CHARACTERS[Number(id)].name === d.name));
	if (!avatarId) return;
	const levels = (values, index) => [Math.min(90, values[0] + Number(d.promoted[index])), ...values.slice(2)];
	const from = levels(d.from, 0), to = levels(d.to, 1);
	if (!from.some((value, i) => value < to[i])) return;
	try {
		return await query({
			userId,
			uid,
			avatarId,
			from,
			to
		});
	} catch {
		return { status: "unavailable" };
	}
}

export { inventoryForGrowth };