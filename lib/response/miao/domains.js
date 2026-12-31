import { getArtworkLoader } from "../../model/miao/artwork.js";
import { renderComponentIsHtmlToBuffer } from "../../model/renderCard.js";
import { domainList } from "../../model/miao/domains.js";
import DomainCard from "../../img/views/DomainCard.js";
import { sendRows } from "./libraryReply.js";
import { catalog } from "../../model/miao/wiki.js";
import * as mhy from "alemonjs-mhy";
import { createEvent } from "alemonjs";

// src/response/miao/domains.ts
async function dropIcons(names) {
	const prepare = getArtworkLoader(mhy);
	if (typeof prepare !== "function") return {};
	const sets = await catalog(218).catch(() => []);
	const icons = names.map((name) => ({
		name,
		icon: sets.find((s) => s.name === name)?.icon ?? ""
	}));
	await prepare(icons, "artifact");
	return Object.fromEntries(icons.filter((item) => item.icon.startsWith("data:image/")).map((item) => [item.name, item.icon]));
}
var domains_default = async (e) => {
	const event = createEvent({
		event: e,
		selects: [
			"message.create",
			"private.message.create",
			"interaction.create",
			"private.interaction.create"
		]
	});
	const d = domainList(e.MessageText ?? "");
	const icons = await dropIcons(d.items.flatMap((x) => x.sets)).catch(() => ({}));
	const nav = [];
	if (d.page > 1) nav.push(["上一页", "/喵喵查看副本别名 第" + (d.page - 1) + "页"]);
	if (d.page < d.pages) nav.push(["下一页", "/喵喵查看副本别名 第" + (d.page + 1) + "页"]);
	nav.push(["面板帮助", "/喵喵面板帮助"]);
	const actions = d.items.map((x) => [x.name, "/喵喵刷副本 " + x.name]);
	return sendRows(event, renderComponentIsHtmlToBuffer(DomainCard, {
		data: d,
		icons
	}), [
		actions.slice(0, 3),
		actions.slice(3),
		nav
	], d.items.map((x) => x.name + (x.aliases.length ? "\n别名  " + x.aliases.join("、") : "") + "\n掉落  " + x.sets.join(" / ") + "\n").join("\n"));
};

export { domains_default as default };