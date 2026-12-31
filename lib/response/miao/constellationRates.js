import { renderComponentIsHtmlToBuffer } from "../../model/renderCard.js";
import { constellationIndex, getConstellations } from "../../model/miao/lelaerApi.js";
import { reportArt, reportPage } from "../../model/miao/report.js";
import ConstellationCard from "../../img/views/ConstellationCard.js";
import { sendRows } from "./libraryReply.js";
import { createEvent } from "alemonjs";

// src/response/miao/constellationRates.ts
var constellationRates_default = async (e) => {
	const event = createEvent({
		event: e,
		selects: [
			"message.create",
			"private.message.create",
			"interaction.create",
			"private.interaction.create"
		]
	});
	const text = e.MessageText ?? "";
	const index = constellationIndex(text);
	const { rows, version, update } = await getConstellations(index);
	const help = ["社区帮助", "/喵喵社区帮助"];
	if (!rows.length) return sendRows(event, false, [[help]], "暂未获取到完整的社区命座分布，请稍后再试。");
	const { items, buttons, label } = reportPage(text, rows, 10);
	const list = await reportArt(items);
	const title = index < 0 ? "角色命座分布" : index + " 命占比排行";
	const select = [["分布", "/原神角色命座分布"]];
	for (let i = 0; i < 7; i++) select.push([i + "命", "/原神角色" + i + "命"]);
	const lines = items.map((r) => r.name + " " + (index < 0 ? r.rates.map((v) => v + "%").join(" / ") : r.rate + "%"));
	return sendRows(event, renderComponentIsHtmlToBuffer(ConstellationCard, { data: {
		title,
		list,
		index,
		label,
		version,
		update
	} }), [
		select.slice(0, 4),
		select.slice(4),
		buttons.length ? buttons : [help]
	], [
		title,
		label,
		index < 0 ? "各角色样本中零至六命占比" : "仅计指定命座",
		...lines,
		update
	].join("\n"));
};

export { constellationRates_default as default };