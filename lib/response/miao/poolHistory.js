import { renderComponentIsHtmlToBuffer } from "../../model/renderCard.js";
import { poolHistory, poolLines } from "../../model/miao/poolHistory.js";
import { customAliases, scopeKey } from "../../model/miao/roleAlias.js";
import { reportArt } from "../../model/miao/report.js";
import PoolHistoryCard from "../../img/views/PoolHistoryCard.js";
import { sendRows } from "./libraryReply.js";
import { createEvent } from "alemonjs";

// src/response/miao/poolHistory.ts
var poolHistory_default = async (e) => {
	const event = createEvent({
		event: e,
		selects: [
			"message.create",
			"private.message.create",
			"interaction.create",
			"private.interaction.create"
		]
	});
	const text = e.MessageText.trim();
	let data = poolHistory(text);
	if (!data.total && !data.help && !data.item) {
		const custom = await customAliases(scopeKey(event.Platform, event.BotId ?? event.Target?.BotId ?? "")).catch(() => []);
		if (custom.length) data = poolHistory(text, custom);
	}
	const names = data.full ? [...new Set(data.shown.flatMap((x) => x.row.char5))] : [];
	const icons = await reportArt(names.map((name) => ({ name })), data.game);
	const faces = Object.fromEntries(icons.map((x) => [x.name, x.faceImg]));
	return sendRows(event, renderComponentIsHtmlToBuffer(PoolHistoryCard, {
		data,
		faces
	}), data.actions, [
		data.title,
		data.status,
		data.label,
		...poolLines(data)
	].filter(Boolean).join("\n"));
};

export { poolHistory_default as default };