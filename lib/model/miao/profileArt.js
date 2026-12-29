import { sets } from "../../assets/artworkAliases.js";
import relicSets_default from "../../assets/gs/relicSets.js";
import { getArtworkLoader, reportMissing } from "./artwork.js";
import { artwork } from "./materials.js";
import { cached, catalog, pieces } from "./wiki.js";
import { reportArt } from "./report.js";
import * as mhy from "alemonjs-mhy";

// src/model/miao/profileArt.ts
const slots = {
	gs: [
		"生之花",
		"死之羽",
		"时之沙",
		"空之杯",
		"理之冠"
	],
	sr: [
		"头部",
		"手部",
		"躯干",
		"脚部",
		"位面球",
		"连结绳"
	]
};
function labels() {
	return cached("enka-zh-cn", 6048e5, async () => {
		const response = await fetch("https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/loc.json", {
			redirect: "error",
			signal: AbortSignal.timeout(3500)
		});
		if (!response.ok) throw Error("装备名称未加载");
		const table = (await response.json())?.["zh-cn"];
		if (!table || typeof table !== "object" || !Object.keys(table).length) throw Error("装备名称表异常");
		return Object.fromEntries(Object.entries(table).filter(([, name]) => typeof name === "string" && name.length < 80));
	});
}
function resolveRail(a) {
	const id = a.setId ?? /(?:^|\/)relic\/(\d+)_\d+\.png$/.exec(a.icon ?? "")?.[1];
	const name = id && sets[String(id)];
	return name ? {
		...a,
		setName: name
	} : a;
}
function resolveRelic(a) {
	const id = /(?:^|\/)UI_RelicIcon_(\d+)_[1-5](?:\.png)?$/.exec(a.icon ?? "")?.[1] ?? String(a.setId ?? "");
	const row = relicSets_default[id];
	return row?.[a.pos] ? {
		...a,
		setName: row[0],
		name: row[a.pos]
	} : a;
}
async function profileArt(rows, game, gear = true) {
	const sr = game === "sr";
	const prepare = getArtworkLoader(mhy, "面板");
	const faces = reportArt(rows.map((a) => sr && /^(星|穹)·/.test(a.name) ? {
		...a,
		avatar: a.icon
	} : a), game);
	const arts = gear ? rows.flatMap((a) => (a.artifacts ?? []).map(sr ? resolveRail : resolveRelic)) : [];
	const weapons = gear ? rows.flatMap((a) => a.weapon ? [a.weapon] : []) : [];
	const numeric = (s) => /^\d+$/.test(String(s));
	const dict = !sr && (arts.some((a) => numeric(a.setName)) || weapons.some((w) => numeric(w.name))) ? await labels().catch(() => null) : null;
	const label = (s) => numeric(s) ? dict?.[s] ?? "" : s;
	const images = weapons.map((w) => ({
		id: w.id,
		name: label(w.name),
		icon: ""
	}));
	const load = async (items, kind) => {
		if (typeof prepare === "function" && items.length) await prepare(items, kind).catch(() => void 0);
	};
	const weaponTask = load(images.filter((i) => i.name || i.id), sr ? "lightCone" : "weapon");
	const localParts = arts.map((a) => artwork(game, "part", label(a.setName), String(a.pos)));
	arts.forEach((a, i) => {
		if (!localParts[i]) reportMissing("面板", game, "part", (label(a.setName) || a.name || "未知套装") + " 第" + a.pos + "位", a.setId);
	});
	const setNames = Array.from(new Set(arts.filter((_, i) => !localParts[i]).map((a) => label(a.setName)).filter(Boolean))).slice(0, 12);
	const sets = setNames.length ? await catalog(sr ? 30 : 218).catch(() => []) : [];
	const parts = /* @__PURE__ */ new Map();
	await Promise.all(setNames.map(async (name) => {
		const entry = sets.find((x) => x.name === name);
		if (!entry) return;
		const partsList = await pieces(entry.id, sr).catch(() => null);
		for (const item of partsList ?? []) if (item.icon?.startsWith("https://")) parts.set(name + "|" + item.slot, { ...item });
	}));
	const partsByItem = arts.map((a, i) => {
		const slot = slots[game][Number(a.pos) - 1] ?? "装备";
		const setName = label(a.setName);
		return {
			slot,
			setName,
			part: localParts[i] ? {
				name: label(a.name) || slot,
				icon: localParts[i]
			} : parts.get(setName + "|" + slot)
		};
	});
	await Promise.all([weaponTask, load([...new Set(partsByItem.flatMap((p) => p.part ? [p.part] : []))])]);
	const local = (src) => src?.startsWith("data:image/") ? src : "";
	let i = 0, j = 0;
	return (await faces).map((a) => {
		if (!gear) return {
			...a,
			icon: a.faceImg ?? ""
		};
		const weapon = a.weapon ? images[i++] : void 0;
		return {
			...a,
			icon: a.faceImg ?? "",
			weapon: weapon && a.weapon ? {
				...a.weapon,
				name: weapon.name || "武器",
				icon: local(weapon.icon)
			} : void 0,
			artifacts: a.artifacts?.map((art) => {
				const { part, setName, slot } = partsByItem[j++];
				return {
					...art,
					name: part?.name ?? (label(art.name) || slot),
					setName,
					icon: local(part?.icon)
				};
			})
		};
	});
}

export { labels, profileArt, slots };