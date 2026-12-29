// src/model/miao/profileSource.ts
/** 仅部署者可配置。公开面板请求不使用米游社凭据。 */
function profileSource(game) {
	const key = game === "gs" ? "MIAO_GS_PROFILE" : "MIAO_SR_PROFILE";
	const raw = process.env[key + "_URL"]?.trim();
	if (!raw) return;
	const url = URL.parse(raw);
	if (!url || url.protocol !== "https:" || url.username || url.password || url.search || url.hash) return;
	const label = process.env[key + "_NAME"]?.trim();
	return {
		base: url.href.replace(/\/+$/, ""),
		name: label && /^[\p{L}\p{N} ._-]{1,18}$/u.test(label) ? label : "自定义服务"
	};
}

export { profileSource };