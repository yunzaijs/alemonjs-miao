import { materialFormat } from "./materialFormat.js";

// src/model/miao/mapCache.ts
const pending = /* @__PURE__ */ new Map();
const maps = /* @__PURE__ */ new Map();
const cap = 33554432;
function mapEntry(key, now = Date.now()) {
	const hit = maps.get(key);
	if (hit && hit.until > now) return hit.bytes;
	maps.delete(key);
}
function clearMap(key) {
	pending.delete(key);
	return maps.delete(key);
}
function saveMap(key, bytes, now = Date.now()) {
	if (!bytes.length || bytes.length > 8388608) return;
	maps.delete(key);
	let total = bytes.length;
	for (const [k, item] of maps) if (item.until <= now) maps.delete(k);
	else total += item.bytes.length;
	for (const [k, item] of maps) {
		if (total <= cap && maps.size < 64) break;
		total -= item.bytes.length;
		maps.delete(k);
	}
	maps.set(key, {
		bytes,
		until: now + 216e5
	});
}
async function downloadMap(url) {
	const res = await fetch(url, {
		method: "get",
		redirect: "error",
		signal: AbortSignal.timeout(15e3)
	});
	const contentType = res.headers.get("content-type") ?? "";
	if (!res.ok || Number(res.headers.get("content-length")) > 8388608 || !/^image\/(png|jpeg|webp|gif)(;|$)/i.test(contentType)) {
		await res.body?.cancel();
		throw new Error("地图接口未返回有效图片");
	}
	const reader = res.body?.getReader();
	if (!reader) throw Error("地图为空");
	const pieces = [];
	let size = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		size += value.length;
		if (size > 8388608) {
			await reader.cancel();
			throw Error("地图过大");
		}
		pieces.push(value);
	}
	const buffer = Buffer.concat(pieces);
	if ("image/" + materialFormat(buffer, false) !== contentType.split(";")[0].trim().toLowerCase()) throw new Error("地图文件头与格式不一致");
	return buffer;
}
function loadMap(url) {
	const existing = pending.get(url);
	if (existing) return existing;
	const job = downloadMap(url).then((bytes) => {
		if (pending.get(url) === job) saveMap(url, bytes);
		return bytes;
	}).finally(() => {
		if (pending.get(url) === job) pending.delete(url);
	});
	pending.set(url, job);
	return job;
}

export { clearMap, loadMap, mapEntry, saveMap };