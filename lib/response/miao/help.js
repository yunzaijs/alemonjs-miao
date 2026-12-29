import MiaoHelp, { guideContent } from "../../img/views/MiaoHelp.js";
import { sendRows } from "./libraryReply.js";
import * as mhy from "alemonjs-mhy";
import { createEvent } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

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
	const fallback = [
		title,
		...groups.map((g) => g.group + "\n" + g.list.map((x) => x.title).join("　")),
		footer
	].join("\n");
	return sendRows(event, renderComponentIsHtmlToBuffer(MiaoHelp, {
		topic,
		icons: Reflect.get(mhy, "mihoyoGuideIcons")
	}), buttons, fallback);
};

export { help_default as default };