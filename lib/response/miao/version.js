import { libraryReply } from "./libraryReply.js";
import { release } from "../../model/miao/release.js";
import VersionCard from "../../img/views/VersionCard.js";
import { renderComponentIsHtmlToBuffer } from "../../model/renderCard.js";
import { createEvent } from "alemonjs";

// src/response/miao/version.ts
var version_default = (e) => {
	const event = createEvent({
		event: e,
		selects: [
			"private.message.create",
			"message.create",
			"interaction.create",
			"private.interaction.create"
		]
	});
	return libraryReply(event, renderComponentIsHtmlToBuffer(VersionCard, { data: release }), [
		["更新日志", "/喵喵更新日志"],
		["查看设置", "/喵喵设置"],
		["喵喵帮助", "/喵喵帮助"]
	], [
		release.name + " · v" + release.version,
		release.description,
		"/喵喵帮助"
	].join("\n"));
};

export { version_default as default };