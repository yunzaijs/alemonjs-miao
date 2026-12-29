import { artKey, faceAliases, libraries, library } from "./artworkKeys.js";
import { blobPattern, facePattern, iconPattern, materialFormat, parseCatalog } from "./materialFormat.js";
import { createHash } from "node:crypto";
import fs, { readFileSync } from "node:fs";
import { copyFile, mkdir, mkdtemp, readFile, readdir, rename, rm, rmdir, unlink, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

// src/model/miao/materials.ts
const indexed = Object.fromEntries(Object.entries(libraries).map(([key, [label, slug]]) => [key, {
	label,
	branch: "materials-" + slug,
	revision: "absent-" + key,
	count: 0,
	size: "0.0",
	digest: ""
}]));
const packs = {
	...indexed,
	gs: {
		label: "原神头像",
		branch: "materials-gs",
		revision: "834d334423595d84623d70cbd1071d108ae0ea59",
		count: 117,
		size: "3.3",
		digest: "8ab896d74e2f0b55502ae8835cdf234308d3d0a9b6eb44d42395923fdfc29dbe"
	},
	sr: {
		label: "星铁头像",
		branch: "materials-sr",
		revision: "1ed1541fc7f66ac02b3f8363c38e1ab0fcd1d77c",
		count: 90,
		size: "3.2",
		digest: "84459ba31925416360717754f391c31c9480641278f565a5a52568dcd2440dbe"
	},
	icons: {
		label: "星铁图标",
		branch: "materials",
		revision: "ba05bf18bf9a14b18c6bbfe017af7de82417c245",
		count: 1420,
		size: "23.1",
		digest: "a436ef7862b86352922e98a403c0da56c5c1eff78befae65d90c70edae726487"
	}
};
const keys = Object.keys(packs);
const root = process.env.MIAO_MATERIAL_DIR ?? join(process.cwd(), "data", "alemonjs-miao", "materials");
const bundle = (key) => join(root, "..", "bundles", packs[key].branch);
const indexes = /* @__PURE__ */ new Map();
const isLibrary = (key) => Object.hasOwn(libraries, key);
const sha = (data) => createHash("sha256").update(data).digest("hex");
const repository = "https://github.com/yunzaijs/alemonjs-miao.git";
const pointer = (key) => join(root, key + ".json");
const target = (pack) => join(root, pack.version === 1 ? packs[pack.key].revision : pack.key + "-" + pack.digest);
function valid(key, data) {
	return data?.key === key && Number.isSafeInteger(data.version) && data.version >= 2 && Number.isInteger(data.count) && data.count > 0 && data.count <= 2e4 && typeof data.digest === "string" && /^[a-f0-9]{64}$/.test(data.digest) && typeof data.size === "string" && /^\d{1,3}\.\d$/.test(data.size);
}
function complete(pack) {
	if (!pack.digest) return false;
	try {
		return readFileSync(join(target(pack), "complete"), "utf8") === pack.digest;
	} catch {
		return false;
	}
}
function baseline(key) {
	const { count, digest, size } = packs[key];
	return {
		key,
		version: 1,
		count,
		digest,
		size
	};
}
const active = /* @__PURE__ */ new Map();
function currentPack(key) {
	if (!active.has(key)) {
		try {
			const pack = JSON.parse(readFileSync(pointer(key), "utf8"));
			if (valid(key, pack)) active.set(key, pack);
		} catch {}
		if (!active.has(key)) active.set(key, baseline(key));
	}
	return active.get(key);
}
function installed(key) {
	return complete(currentPack(key));
}
async function latest(key) {
	const res = await fetch("https://raw.githubusercontent.com/yunzaijs/alemonjs-miao/" + packs[key].branch + "/materials.json", {
		redirect: "error",
		signal: AbortSignal.timeout(8e3)
	});
	if (res.status === 404 && !isLibrary(key)) return baseline(key);
	if (res.status === 404) {
		const local = bundled(key);
		if (local) return local;
	}
	if (!res.ok) throw Error("无法获取素材清单");
	const pack = await res.json();
	if (!valid(key, pack)) throw Error("素材清单无效");
	return pack;
}
function artwork(game, type, name, detail = "") {
	if (!name) return;
	const key = library(game, type);
	const pack = currentPack(key);
	if (!pack.digest) return;
	let index = indexes.get(key);
	if (!index) try {
		index = parseCatalog(readFileSync(join(target(pack), "catalog.json")));
		indexes.set(key, index);
	} catch {
		return;
	}
	const label = game === "zzz" && type === "artifact" ? name.replace(/\s*[[【（(][1-6][\]】）)]$/, "") : name;
	const file = index[artKey(game, type, label, detail)] ?? (game === "zzz" && type === "face" && Object.hasOwn(faceAliases, name) ? index[artKey(game, type, faceAliases[name], detail)] : void 0);
	if (file) return imageData(key, file);
}
function imageData(key, path) {
	if (isLibrary(key) ? !blobPattern.test(path) : !(key === "icons" ? iconPattern : facePattern).test(path)) return;
	try {
		const data = readFileSync(join(target(currentPack(key)), path));
		if (isLibrary(key) && "files/" + sha(data) !== path) return;
		const type = materialFormat(data, key === "icons");
		return type ? "data:image/" + type + ";base64," + data.toString("base64") : void 0;
	} catch {
		return;
	}
}
function resolveIcon(name) {
	return imageData("icons", name) ?? "";
}
function sources(mirrors) {
	const urls = /* @__PURE__ */ new Set();
	if (Array.isArray(mirrors)) for (const value of mirrors) {
		if (typeof value !== "string") continue;
		try {
			const prefix = new URL(value.trim());
			if (prefix.protocol === "https:" && !prefix.username && !prefix.password && !prefix.search && !prefix.hash) urls.add(prefix.href.replace(/\/+$/, "") + "/https://github.com/yunzaijs/alemonjs-miao.git");
		} catch {
			continue;
		}
	}
	urls.add(repository);
	return [...urls];
}
async function download(pack, url, dir) {
	const output = join(dir, "verified");
	if (!url) {
		const from = bundle(pack.key);
		const paths = await filesAt(from, pack.key);
		for (const folder of new Set(paths.map(dirname))) await mkdir(join(output, folder), { recursive: true });
		for (const path of paths) await copyFile(join(from, path), join(output, path), fs.constants.COPYFILE_FICLONE | fs.constants.COPYFILE_EXCL);
	} else await clone(pack, url, dir, output);
	await verify(output, pack);
	await writeFile(join(output, "complete"), pack.digest);
	const dest = target(pack);
	const backup = join(root, ".previous-" + pack.key + "-" + dir.split(".install-").pop());
	let moved = false;
	try {
		await rename(dest, backup);
		moved = true;
	} catch (e) {
		if (e.code !== "ENOENT") throw e;
	}
	try {
		await rename(output, dest);
	} catch (error) {
		if (moved) await rename(backup, dest);
		throw error;
	}
	if (moved) try {
		for (const path of await filesAt(backup, pack.key)) await unlink(join(backup, path));
		await unlink(join(backup, "complete")).catch(() => void 0);
		for (const folder of [
			"files",
			"icon/item",
			"icon/skill",
			"icon",
			"face",
			""
		]) await rmdir(join(backup, folder)).catch(() => void 0);
	} catch {
		globalThis.logger?.warn("[miao] 已保留旧素材目录", backup);
	}
}
function allowed(key, path) {
	return isLibrary(key) ? path === "catalog.json" || blobPattern.test(path) : (key === "icons" ? iconPattern : facePattern).test(path);
}
async function filesAt(dir, key) {
	return (await readdir(dir, { recursive: true })).map((p) => p.replaceAll("\\", "/")).filter((p) => allowed(key, p)).sort();
}
async function verify(dir, pack) {
	const paths = await filesAt(dir, pack.key);
	const indexed = isLibrary(pack.key);
	if (paths.length !== pack.count + Number(indexed)) throw Error("数量不匹配");
	const hash = createHash("sha256");
	let total = 0;
	for (const path of paths) {
		const data = await readFile(join(dir, path));
		total += data.length;
		if (total > 268435456) throw Error("超过容量限制");
		if (path === "catalog.json") {
			const rows = parseCatalog(data);
			for (const id of Object.keys(rows)) {
				const [game, type] = id.split("|");
				if (library(game, type) !== pack.key) throw Error("素材分区错误");
			}
			const refs = new Set(Object.values(rows));
			if (refs.size !== pack.count || paths.some((p) => p !== path && !refs.has(p))) throw Error("索引引用不完整");
		} else if (!materialFormat(data, pack.key === "icons") || indexed && path !== "files/" + sha(data)) throw Error("图片损坏 " + path);
		hash.update(path + "\0").update(data);
	}
	if (hash.digest("hex") !== pack.digest) throw Error("素材校验失败");
}
async function checkMaterials(key) {
	const pack = currentPack(key);
	if (!pack.digest || pack.version === 1 && !installed(key)) return packs[key].label + "未安装";
	await verify(target(pack), pack);
	if (!complete(pack)) throw Error("安装标记异常");
	return packs[key].label + " v" + pack.version + " 完整，共 " + pack.count + " 张";
}
async function clone(pack, url, dir, output) {
	const git = await import("isomorphic-git");
	const { request } = await import("isomorphic-git/http/node");
	const { key } = pack;
	const signal = AbortSignal.timeout(3e5);
	const options = {
		fs,
		dir,
		cache: {}
	};
	await git.clone({
		...options,
		url,
		ref: packs[key].branch,
		depth: 1,
		singleBranch: true,
		noTags: true,
		noCheckout: true,
		http: { request: (args) => request({
			...args,
			signal
		}) }
	});
	const oid = await git.resolveRef({
		...options,
		ref: "HEAD"
	});
	if (pack.version === 1 && oid !== packs[key].revision) throw new Error("素材版本不匹配");
	const paths = (await git.listFiles({
		...options,
		ref: "HEAD"
	})).filter((path) => allowed(key, path)).sort();
	if (paths.length !== pack.count + Number(isLibrary(key))) throw Error("数量不匹配");
	for (const folder of new Set(paths.map(dirname))) await mkdir(join(output, folder), { recursive: true });
	let bytes = 0;
	for (const path of paths) {
		const { blob } = await git.readBlob({
			...options,
			oid,
			filepath: path
		});
		bytes += blob.length;
		if (bytes > 268435456) throw Error("素材格式或大小异常");
		await writeFile(join(output, path), blob, { flag: "wx" });
	}
}
function bundled(key) {
	try {
		const info = JSON.parse(readFileSync(join(bundle(key), "materials.json"), "utf8"));
		if (valid(key, info)) return info;
	} catch {}
}
async function install(key, mirrors, update, repair) {
	const { label } = packs[key];
	const previous = currentPack(key);
	const exists = installed(key);
	if (exists && !update && !repair) return label + "已安装，跳过下载";
	if (!exists && update && !repair) return label + "未安装，已跳过";
	if (exists && repair) try {
		return await checkMaterials(key);
	} catch {}
	const local = bundled(key);
	const remote = local && (!update || repair) && local.version >= previous.version ? local : await latest(key).catch((error) => {
		if (local && (!exists || local.version > previous.version || repair)) return local;
		if (!exists && !isLibrary(key)) return baseline(key);
		throw error;
	});
	const pack = local && local.version > remote.version ? local : remote;
	if (local && local.version === remote.version && local.digest !== remote.digest) throw Error("离线包与远端同版本内容不一致");
	if (!pack.digest) throw Error("缺少发布清单");
	if (pack.version < previous.version) throw Error("远端版本较旧，拒绝回退");
	if (pack.version === previous.version) {
		if (pack.digest !== previous.digest) throw Error("同版本素材校验值发生变化");
		if (exists && !repair) return label + "已是最新版本 v" + pack.version;
	}
	await mkdir(root, { recursive: true });
	for (const url of [...local?.digest === pack.digest ? [""] : [], ...sources(mirrors)]) {
		const dir = await mkdtemp(join(root, ".install-"));
		try {
			if (repair || !complete(pack)) await download(pack, url, dir);
			else await verify(target(pack), pack);
			if (pack.version > 1) {
				const tmp = join(dir, "active.json");
				await writeFile(tmp, JSON.stringify(pack));
				await rename(tmp, pointer(key));
			}
			indexes.delete(key);
			active.set(key, pack);
			return label + (repair ? "已修复" : exists ? "已更新" : "已安装") + "至 v" + pack.version + "，共 " + pack.count + " 张";
		} catch (error) {
			globalThis.logger?.warn("[miao] 素材下载失败", key, url ? new URL(url).host : "local", error);
		} finally {
			await rm(dir, {
				recursive: true,
				force: true
			});
		}
	}
	throw new Error("所有下载源均失败");
}
const pending = /* @__PURE__ */ new Map();
function installMaterials(key, mirrors = [], update = false, repair = false) {
	const current = pending.get(key);
	if (current) return current;
	const task = install(key, mirrors, update, repair).finally(() => pending.delete(key));
	pending.set(key, task);
	return task;
}
function uninstallMaterials(key) {
	if (pending.has(key)) return Promise.reject(Error("素材包正在使用"));
	const task = removeCurrent(key).finally(() => pending.delete(key));
	pending.set(key, task);
	return task;
}
async function removeCurrent(key) {
	const pack = currentPack(key);
	if (!pack.digest || pack.version === 1 && !installed(key)) return packs[key].label + "未安装";
	await checkMaterials(key);
	const dir = target(pack);
	const paths = await filesAt(dir, key);
	if (pack.version > 1) await unlink(pointer(key));
	active.delete(key);
	indexes.delete(key);
	for (const path of [...paths, "complete"]) await unlink(join(dir, path));
	return packs[key].label + "已卸载";
}
function materialSelection(action, arg = "") {
	if (!action) return [];
	const current = keys.filter((k) => installed(k) || currentPack(k).version > 1);
	if (!arg) return [
		"更新",
		"修复",
		"检查"
	].includes(action) ? current : [];
	if (arg === "全部") return action === "安装" ? keys.filter(isLibrary) : current;
	const groups = {
		原神: "gs",
		星铁: "sr",
		绝区零: "zzz",
		zzz: "zzz"
	};
	if (Object.hasOwn(groups, arg)) {
		const game = groups[arg];
		return keys.filter((k) => isLibrary(k) ? k.startsWith(game) && !k.endsWith("Art") || k === "common" && action === "安装" : action !== "安装" && installed(k) && (k === game || game === "sr" && k === "icons"));
	}
	const aliases = {
		原神圣遗物: "gsEquip",
		星铁遗器: "srEquip",
		绝区零驱动盘: "zzzEquip"
	};
	if (Object.hasOwn(aliases, arg)) return [aliases[arg]];
	if (action === "安装" && arg === "星铁图标") return ["srRole", "srItem"];
	return keys.filter((k) => k === arg || packs[k].label === arg);
}

export { artwork, bundled, checkMaterials, currentPack, imageData, installMaterials, installed, keys, materialSelection, packs, resolveIcon, sources, uninstallMaterials };