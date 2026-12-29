// src/model/miao/materialFormat.ts
const iconPattern = /^icon\/(skill|item)\/[a-zA-Z0-9_]+\.png$/;
const facePattern = /^face\/[^/\\:]+\.webp$/u;
function materialFormat(data, icons) {
	if (data.length < 24 || data.length > 8388608) return;
	if (data.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") return "png";
	if (!icons && ["GIF87a", "GIF89a"].includes(data.toString("ascii", 0, 6))) return "gif";
	if (!icons && data.readUInt16BE(0) === 65496 && data.readUInt16BE(data.length - 2) === 65497) return "jpeg";
	if (!icons && data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP") return "webp";
}
const blobPattern = /^files\/[a-f0-9]{64}$/;
function parseCatalog(data) {
	const rows = JSON.parse(data.toString("utf8"));
	if (!rows || typeof rows !== "object" || Array.isArray(rows) || !Object.keys(rows).length || Object.entries(rows).some(([k, v]) => !/^(gs|sr|zzz)\|[a-zA-Z0-9]+\|/.test(k) || typeof v !== "string" || !blobPattern.test(v))) throw Error("素材索引无效");
	return rows;
}

export { blobPattern, facePattern, iconPattern, materialFormat, parseCatalog };