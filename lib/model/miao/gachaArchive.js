// src/model/miao/gachaArchive.ts
const object = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
function date(v) {
	if (typeof v !== "string" || !/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(v)) return false;
	const t = Date.parse(v.replace(" ", "T") + "Z");
	return Number.isFinite(t) && new Date(t).toISOString().slice(0, 19).replace("T", " ") === v;
}
function sameRecord(a, b) {
	return a.gachaType === b.gachaType && (!a.itemId || !b.itemId || a.itemId === b.itemId) && a.time === b.time && a.rankType === b.rankType && a.name === b.name && a.itemType === b.itemType;
}
function parseArchive(text, game, uid, allowed) {
	if (Buffer.byteLength(text) > 2097152) return "单次导入不超过 2 MB，请按时间分批。";
	let data;
	try {
		data = JSON.parse(text);
	} catch {
		return "记录不是有效的 JSON，请核对完整内容。";
	}
	const sameUid = (v) => v === uid || typeof v === "number" && Number.isSafeInteger(v) && String(v) === uid;
	const integer = (v) => typeof v === "number" ? v : typeof v === "string" && /^[1-9]\d*$/.test(v) ? Number(v) : NaN;
	const key = game === "gs" ? "hk4e" : "hkrpg";
	if (object(data) && ("hk4e" in data || "hkrpg" in data || "nap" in data)) {
		const accounts = data[key];
		if (!Array.isArray(accounts)) return "文件里没有当前游戏的记录。";
		const matches = accounts.filter((a) => object(a) && sameUid(a.uid));
		if (matches.length !== 1) return "文件中没有唯一匹配当前 UID 的记录。";
		data = matches[0];
	}
	const owner = object(data) ? data.uid : void 0;
	const meta = object(data) && object(data.info) ? data.info.uid : void 0;
	if ([owner, meta].some((n) => n !== void 0 && !sameUid(n))) return "记录 UID 与当前绑定不一致。";
	const list = Array.isArray(data) ? data : object(data) ? data.list : null;
	if (!Array.isArray(list) || !list.length || list.length > 5e3) return "每批需要 1 至 5000 条记录。";
	const result = {};
	const seen = /* @__PURE__ */ new Map();
	for (const row of list) {
		if (!object(row) || !sameUid(row.uid === void 0 ? owner ?? meta : row.uid)) return "记录缺少 UID 或与当前绑定不一致。";
		const { name, time, id } = row;
		const rank = integer(row.rank_type);
		const type = integer(row.gacha_type);
		const pool = game === "gs" && type === 400 ? 301 : type;
		if (!allowed.includes(pool) || row.uigf_gacha_type !== void 0 && integer(row.uigf_gacha_type) !== pool) return "卡池与当前游戏或分池编号不一致。";
		const kind = row.item_type;
		if (typeof kind !== "string" || typeof id !== "string" || !/^[1-9]\d{0,39}$/.test(id) || typeof name !== "string" || !name.trim() || name.length > 96 || /[\p{Cc}<>]|https?:|authkey|cookie|token/iu.test(name) || !date(time) || ![
			3,
			4,
			5
		].includes(rank) || kind !== "角色" && kind !== (game === "gs" ? "武器" : "光锥")) return "记录字段不完整，请检查字符串 ID、时间、物品名称、类别和星级。";
		const item = {
			...typeof row.item_id === "string" && /^[1-9]\d{0,19}$/.test(row.item_id) ? { itemId: row.item_id } : {},
			name: name.trim(),
			time,
			id,
			itemType: kind,
			rankType: rank,
			gachaType: type
		};
		const prev = seen.get(pool + ":" + id);
		if (prev && !sameRecord(prev, item)) return "同一记录 ID 存在冲突，整批未导入。";
		seen.set(pool + ":" + id, prev?.itemId ? prev : item);
		(result[pool] ??= []).push(item);
	}
	return result;
}
function exportArchive(pools, game, uid, allowed, version, now = Date.now()) {
	const items = Object.values(pools).flat();
	if (!items.length) return [];
	const timezone = uid.startsWith("6") ? -5 : uid.startsWith("7") ? 1 : 8;
	const timestamp = Math.floor(now / 1e3);
	const common = {
		export_app: "alemonjs-miao",
		export_app_version: version,
		export_timestamp: timestamp
	};
	const files = [];
	const v4 = items.every((r) => /^[1-9]\d{0,19}$/.test(r.itemId ?? ""));
	for (let i = 0; i < items.length; i += 2e3) {
		const list = items.slice(i, i + 2e3).map((r) => ({
			id: r.id,
			gacha_type: String(r.gachaType),
			time: r.time,
			name: r.name,
			item_type: r.itemType,
			rank_type: String(r.rankType),
			count: "1",
			...game === "gs" ? { uigf_gacha_type: r.gachaType === 400 ? "301" : String(r.gachaType) } : {},
			...r.itemId && /^[1-9]\d{0,19}$/.test(r.itemId) ? { item_id: r.itemId } : {},
			...!v4 ? {
				uid,
				lang: "zh-cn"
			} : {}
		}));
		const info = {
			...common,
			uid,
			lang: "zh-cn",
			export_time: new Date(now + timezone * 36e5).toISOString().slice(0, 19).replace("T", " "),
			...game === "gs" ? { uigf_version: "v2.3" } : { srgf_version: "v1.0" }
		};
		const json = JSON.stringify(v4 ? {
			info: {
				...common,
				version: "v4.0"
			},
			[game === "gs" ? "hk4e" : "hkrpg"]: [{
				uid,
				lang: "zh-cn",
				timezone,
				list
			}]
		} : {
			info,
			list
		});
		const parsed = parseArchive(json, game, uid, allowed);
		if (typeof parsed === "string" || Object.values(parsed).flat().length !== list.length) throw new Error("存档未通过回读校验");
		files.push({
			name: (v4 ? "UIGF4" : game === "gs" ? "UIGF2" : "SRGF") + "-" + game + "-" + timestamp + "-" + (files.length + 1) + ".json",
			json
		});
	}
	return files;
}

export { exportArchive, parseArchive, sameRecord };