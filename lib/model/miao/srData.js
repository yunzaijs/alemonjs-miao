import { srTableName } from "./srNames.js";
import { SR_CHARACTER_DATA, trailblazerForms } from "../../assets/sr/character/index.js";
import { artwork, resolveIcon } from "./materials.js";
import { ELEMENT_ICONS, PATH_ICONS } from "../../assets/sr/img/index.js";
import items_default from "../../assets/sr/items/index.js";

// src/model/miao/srData.ts
/**
* 星穹铁道角色数据加载 — 可选图标由素材包提供
*/
const BASE_ATTR_NAMES = {
	atk: "攻击力",
	hp: "生命值",
	def: "防御力",
	speed: "速度",
	cpct: "暴击率",
	cdmg: "暴击伤害",
	aggro: "嘲讽"
};
function rawSrCharacter(name) {
	if (Object.hasOwn(trailblazerForms, name)) return trailblazerForms[name];
	return SR_CHARACTER_DATA[name] ?? SR_CHARACTER_DATA[srTableName(name).replace(/Pro$/, "")];
}
function loadSrCharacter(name) {
	const raw = rawSrCharacter(name);
	if (!raw) return null;
	const baseAttr = [{
		key: "sp",
		name: String(raw.id) === "1511" ? "愿力" : String(raw.id) === "1506" ? "隐藏分" : "能量",
		num: raw.sp ?? 0
	}];
	if (raw.baseAttr) for (const [key, val] of Object.entries(raw.baseAttr)) baseAttr.push({
		key,
		name: BASE_ATTR_NAMES[key] ?? key,
		num: Math.floor(Number(val))
	});
	const skills = [];
	if (raw.skillsData && typeof raw.skillsData === "object") for (const [, val] of Object.entries(raw.skillsData)) {
		const sd = val;
		if (sd.type_text === "dev_连携") continue;
		skills.push({
			id: sd.id,
			name: sd.name,
			type_text: sd.type_text ?? "",
			simple_desc: typeof sd.simple_desc === "string" && sd.simple_desc.trim() ? sd.simple_desc : sd.desc ?? "",
			max_level: sd.max_level ?? 1,
			icon: artwork("sr", "talent", name, sd.name) ?? resolveIcon(sd.icon ?? "")
		});
	}
	const eidolons = [];
	if (Array.isArray(raw.eidolons)) for (const e of raw.eidolons) eidolons.push({
		id: e.id,
		name: e.name,
		effect: e.effect ?? "",
		icon: artwork("sr", "cons", name, e.name) ?? resolveIcon(e.icon ?? "")
	});
	const materialMap = /* @__PURE__ */ new Map();
	if (Array.isArray(raw.materials)) for (const group of raw.materials) {
		if (!Array.isArray(group)) continue;
		for (const m of group) {
			const existing = materialMap.get(String(m.id));
			if (existing) existing.num += m.num;
			else materialMap.set(String(m.id), { num: m.num });
		}
	}
	const materials = [];
	for (const [id, { num }] of materialMap) {
		const item = items_default[id];
		if (!item) continue;
		materials.push({
			id,
			name: item.name,
			num,
			rarity: item.rarity ?? 3,
			icon: artwork("sr", "item", item.name) ?? resolveIcon(item.icon ?? "")
		});
	}
	materials.sort((a, b) => b.rarity - a.rarity);
	return {
		id: raw.id ?? "",
		name: raw.name ?? name,
		rarity: raw.rarity ?? 4,
		element: raw.element ?? "",
		path: raw.path ?? "",
		desc: raw.desc ?? "",
		sp: raw.sp ?? 0,
		cncv: raw.cncv ?? "",
		jpcv: raw.jpcv ?? "",
		portrait: "",
		baseAttr,
		skills,
		eidolons,
		materials
	};
}
/** 获取属性图标 URL */
function srElementIcon(element) {
	return ELEMENT_ICONS[element] ?? "";
}
/** 获取命途图标 URL */
function srPathIcon(pathName) {
	return PATH_ICONS[pathName] ?? "";
}

export { loadSrCharacter, rawSrCharacter, srElementIcon, srPathIcon };