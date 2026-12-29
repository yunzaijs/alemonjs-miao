import { agentName } from "./zzzNames.js";

// src/model/miao/artworkKeys.ts
const libraries = {
	common: ["公共图标", "common"],
	gsRole: ["原神角色", "gs-character"],
	gsEquip: ["原神装备", "gs-equipment"],
	gsItem: ["原神材料", "gs-item"],
	gsArt: ["原神高清", "gs-art"],
	srRole: ["星铁角色", "sr-character"],
	srEquip: ["星铁装备", "sr-equipment"],
	srItem: ["星铁材料", "sr-item"],
	srArt: ["星铁高清", "sr-art"],
	zzzRole: ["绝区零角色", "zzz"],
	zzzEquip: ["绝区零装备", "zzz-equipment"],
	zzzItem: ["绝区零材料", "zzz-item"],
	zzzArt: ["绝区零高清", "zzz-art"]
};
function library(game, type) {
	if ([
		"element",
		"path",
		"property",
		"ui",
		"button"
	].includes(type)) return "common";
	return game + ([
		"weapon",
		"artifact",
		"part"
	].includes(type) ? "Equip" : ["item", "monster"].includes(type) ? "Item" : [
		"art",
		"card",
		"gacha",
		"weaponArt",
		"cinema1",
		"cinema2",
		"cinema3"
	].includes(type) ? "Art" : "Role");
}
function artKey(game, type, name, detail = "") {
	const normalize = (s) => s.normalize("NFKC").replace(/<[^>]+>/g, "").replace(/^【\d+】/, "").replace(/[\s「」『』]/g, "").replace(/[•・]/g, "·").toLowerCase();
	return [
		game,
		type,
		normalize(game === "zzz" && type === "face" ? agentName(name) : name),
		normalize(detail)
	].join("|");
}
const faceAliases = {
	"#1671": "塞西莉亚·罗蕾",
	"#1691": "休琪·赫蒙德",
	塞西莉亚: "塞西莉亚·罗蕾",
	休琪: "休琪·赫蒙德"
};

export { artKey, faceAliases, libraries, library };