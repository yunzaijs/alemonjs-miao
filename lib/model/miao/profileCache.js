import { profileSource } from "./profileSource.js";

// src/model/miao/profileCache.ts
const entries = /* @__PURE__ */ new Map();
const recent = /* @__PURE__ */ new Map();
const active = /* @__PURE__ */ new Map();
function saveRecent(owner, record) {
	recent.delete(owner);
	if (recent.size >= 256) recent.delete(recent.keys().next().value);
	recent.set(owner, record);
}
function invalidate(key) {
	entries.delete(key);
	for (const [owner, record] of recent) if (record.key === key) recent.delete(owner);
}
function remember(owner, key, entry) {
	if (!owner) return;
	saveRecent(owner, {
		key,
		entry
	});
}
const health = /* @__PURE__ */ new Map();
const activity = /* @__PURE__ */ new Map();
const pending = /* @__PURE__ */ new Map();
async function requestProfile(url, signal) {
	const res = await fetch(url, {
		headers: { "User-Agent": "alemonjs-miao/1.0" },
		signal
	});
	if ([
		401,
		403,
		404,
		410
	].includes(res.status)) throw new Error("unavailable-role");
	if (res.status === 429 || res.status >= 500) throw new Error("source-outage");
	return res.ok ? res.json() : null;
}
async function query(key, uid, game, sources, read) {
	const deadline = AbortSignal.timeout(15e3);
	for (const source of sources) {
		if (deadline.aborted) break;
		const service = game + ":" + source;
		const previous = health.get(service);
		if (previous && previous.until > Date.now()) continue;
		const main = source === sources.at(-1);
		const provider = source === profileSource(game)?.base ? "自定义" : main ? game === "gs" ? "Enka.Network" : "Mihomo" : "镜像";
		const name = (game === "gs" ? "原神" : "星铁") + " · " + provider;
		const update = (state, until = 0, success = false) => activity.set(name, {
			name,
			state,
			until,
			ok: success ? Date.now() : activity.get(name)?.ok
		});
		const signal = main ? deadline : AbortSignal.any([deadline, AbortSignal.timeout(4500)]);
		let data;
		try {
			data = await read(uid, source, signal);
		} catch (error) {
			if (error instanceof Error && error.message === "unavailable-role") {
				update("角色不可用");
				invalidate(key);
				if (main) return null;
				continue;
			}
			const failures = (health.get(service)?.failures ?? 0) + 1;
			const until = failures >= 3 ? Date.now() + 3e4 : 0;
			health.set(service, {
				failures,
				until
			});
			update(signal.aborted ? "连接超时" : error instanceof Error && error.message === "source-outage" ? "限频或服务异常" : "读取失败", until);
			continue;
		}
		if (!data) {
			update("无有效响应");
			if (main) invalidate(key);
			continue;
		}
		health.delete(service);
		update(data.avatars.length ? "正常" : "展示为空", 0, true);
		if (!data.avatars.length) {
			invalidate(key);
			if (main) return data;
			continue;
		}
		const configured = profileSource(game);
		data.servName = source === configured?.base ? configured.name : main ? game === "sr" ? "Mihomo" : "Enka.Network" : "MicroGG";
		const now = Date.now();
		const ttl = Number.isFinite(data.ttl) && Number(data.ttl) > 0 ? Math.min(300, Number(data.ttl)) : 60;
		entries.delete(key);
		if (entries.size >= 256) entries.delete(entries.keys().next().value);
		const retryAt = now + (Number.isFinite(data.ttl) && Number(data.ttl) > 0 ? Number(data.ttl) * 1e3 : 0);
		entries.set(key, {
			data,
			until: Math.max(now + ttl * 1e3, retryAt),
			retryAt,
			discard: Math.max(now + 18e5, retryAt)
		});
		return data;
	}
	return null;
}
async function loadPublic(uid, game, custom, mirror, main, read, policy) {
	if (!/^\d{9,10}$/.test(uid)) return null;
	const sources = [...new Set([custom, mirror].filter((base) => !!base && base !== main)), main];
	const key = JSON.stringify([
		game,
		uid,
		sources
	]);
	const now = Date.now();
	for (const [id, item] of entries) if (item.discard <= now) entries.delete(id);
	for (const [owner, record] of recent) if (record.entry && record.entry.discard <= now) {
		recent.set(owner, {
			key: record.key,
			state: "expired",
			discard: record.entry.discard + 3e5
		});
		if (record.entry.discard + 3e5 <= now) recent.delete(owner);
	} else if (!record.entry && record.discard <= now) recent.delete(owner);
	const previous = policy.owner ? recent.get(policy.owner) : void 0;
	const history = previous?.key === key ? previous : void 0;
	const saved = history?.entry;
	policy.onHistory?.(saved ? "available" : history && !history.entry && history.state === "expired" ? "expired" : "missing");
	const fresh = entries.get(key);
	if (policy.localOnly) return saved ? structuredClone({
		...saved.data,
		cached: true,
		stale: saved.until <= now
	}) : null;
	if (policy.refresh && fresh && fresh.retryAt > now) {
		policy.onCooldown?.(Math.ceil((fresh.retryAt - now) / 1e3));
		return null;
	}
	const cleared = history && !history.entry && history.state === "cleared";
	if (!cleared && !policy.refresh && fresh && fresh.until > now && (policy.view || Number(fresh.data.ttl) > 0)) {
		remember(policy.owner, key, fresh);
		return structuredClone({
			...fresh.data,
			cached: true
		});
	}
	let task = pending.get(key);
	if (!task || cleared && history.blocked?.has(task)) {
		const run = () => query(key, uid, game, sources, read);
		task = (task ? task.then(run, run) : run()).finally(() => {
			if (pending.get(key) === task) pending.delete(key);
		});
		pending.set(key, task);
	}
	const owner = policy.owner;
	const request = {
		key,
		task
	};
	if (owner) active.set(owner, request);
	let data;
	let canWrite = false;
	try {
		data = await task;
	} finally {
		if (owner && active.get(owner) === request) {
			active.delete(owner);
			canWrite = true;
		}
	}
	if (data) {
		const item = entries.get(key);
		if (canWrite && item && item.data === data) remember(policy.owner, key, item);
		return structuredClone(data);
	}
	if (saved && policy.owner && recent.get(policy.owner)?.entry !== saved) policy.onHistory?.("missing");
	if (!policy.refresh && policy.owner && saved && recent.get(policy.owner)?.entry === saved && saved.discard > Date.now()) return structuredClone({
		...saved.data,
		stale: true
	});
	return null;
}
function clearOwnedPanels(owner) {
	const record = recent.get(owner);
	const running = active.get(owner);
	active.delete(owner);
	if (!record?.entry && !running) return 0;
	const key = running?.key ?? record.key;
	const task = pending.get(key);
	saveRecent(owner, {
		key,
		state: "cleared",
		discard: Math.max(Date.now() + 18e5, record?.entry?.discard ?? 0),
		blocked: task ? new WeakSet([task]) : void 0
	});
	return 1;
}
function panelDiagnostics(now = Date.now()) {
	return [...activity.values()].map((s) => {
		const time = s.ok ? new Date(s.ok + 288e5).toISOString().slice(5, 16).replace("T", " ") : "暂无";
		const wait = s.until > now ? "，冷却 " + Math.ceil((s.until - now) / 1e3) + " 秒" : "";
		return s.name + " · " + s.state + wait + "\n最近成功 " + time;
	});
}

export { clearOwnedPanels, loadPublic, panelDiagnostics, requestProfile };