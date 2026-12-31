import MiaoHelp, { guideContent } from "../../img/views/MiaoHelp.js";
import { renderComponentIsHtmlToBuffer } from "../../model/renderCard.js";
import { sendRows } from "./libraryReply.js";
import * as mhy from "alemonjs-mhy";
import { createEvent } from "alemonjs";

// src/response/miao/help.ts
var help_default = (e) => {
	const event = createEvent({
		event: e,
		selects: [
			"private.message.create",
			"message.create",
			"interaction.create",
			"private.interaction.create"
		]
	});
	const topic = /面[板版]帮助$/.test(e.MessageText ?? "") ? "面板" : e.MessageText?.match(/(面板|资料|社区|管理|完整)帮助$/)?.[1] ?? "";
	const { title, groups, buttons, footer } = guideContent(topic);
	const content = [
		title,
		...groups.map((g) => ["【" + g.group + "】", ...g.list.map((x) => x.title)].join("\n")),
		footer
	].join("\n\n");
	const fallback = content.length <= 1500 ? content : [
		title,
		"目录较长，请按分类查看。",
		...Array.from(new Set(groups.map((g) => "/喵喵" + g.topic + "帮助")))
	].join("\n");
	return sendRows(event, renderComponentIsHtmlToBuffer(MiaoHelp, {
		topic,
		icons: Reflect.get(mhy, "mihoyoGuideIcons")
	}), buttons, fallback);
};

export { help_default as default };