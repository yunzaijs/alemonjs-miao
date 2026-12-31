import { renderComponentIsHtmlToBuffer } from "../../model/renderCard.js";
import GuideSheet, { sheetText } from "../../img/views/GuideSheet.js";
import { sendRows } from "./libraryReply.js";

// src/response/miao/guideReply.ts
function guideReply(event, data, rows) {
	return sendRows(event, renderComponentIsHtmlToBuffer(GuideSheet, { data }).catch(() => false), rows, sheetText(data));
}

export { guideReply };