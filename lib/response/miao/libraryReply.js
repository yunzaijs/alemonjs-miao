import * as mhy from "alemonjs-mhy";
import { Format, useMessage } from "alemonjs";

// src/response/miao/libraryReply.ts
function libraryReply(event, image, buttons, fallback) {
	return sendRows(event, image, [buttons], fallback);
}
function missingUidReply(event, game, context) {
	const base = game === "sr" ? "/星铁" : "/原神";
	const hint = {
		profile: "临时查询公开展示柜可发送\n" + base + "面板 <UID>",
		backup: "绑定后请私聊管理面板备份。",
		gacha: "绑定后请仅在私聊发送完整的抽卡记录链接。",
		rank: "绑定后请回到群里重新提交排名。"
	};
	const help = context === "rank" ? ["社区帮助", "/喵喵社区帮助"] : ["面板帮助", "/喵喵面板帮助"];
	return libraryReply(event, false, [
		["账号中心", "/米游社帮助"],
		["我的UID", base + "uid"],
		help
	], [
		"尚未绑定" + (game === "sr" ? "星铁" : "原神") + " UID",
		"请私聊发送以下指令，替换为游戏内的数字。",
		base + "绑定uid <UID>",
		"",
		hint[context]
	].join("\n"));
}
async function sendRows(event, image, rows, fallback) {
	const send = Reflect.get(mhy, "sendMihoyoCard");
	if (typeof send === "function") return send(event, image, rows, fallback);
	const [message] = useMessage(event);
	const format = Format.create();
	const value = await Promise.resolve(image).catch(() => false);
	if (Buffer.isBuffer(value) && value.length) format.addImage(value);
	else format.addText(fallback);
	const group = Format.createButtonGroup();
	const buttons = rows.flat();
	const short = buttons.every(([label]) => Array.from(label).length <= 2);
	const columns = Math.max(short ? 3 : 2, Math.ceil(buttons.length / 5));
	const limit = Math.min(4, Math.floor(8 / columns));
	buttons.forEach(([label, cmd], index) => {
		if (index % columns === 0) group.addRow();
		const link = cmd.startsWith("https://");
		const text = Array.from(label.replace(/\s+/gu, "")).slice(0, limit).join("");
		group.addButton(text, cmd, {
			type: link ? "link" : "command",
			autoEnter: !link,
			style: "blue",
			rawData: {}
		});
	});
	if (buttons.length) format.addButtonGroup(group);
	return message.send({ format });
}
function previewReply(event, image, rows, fallback, safe) {
	const preview = Reflect.get(mhy, "sendMihoyoPreview");
	if (typeof preview === "function") return preview(event, image, rows, fallback, safe);
	return sendRows(event, image, safe, fallback);
}
function standingActions(prefix, joined) {
	const row = [["刷新", prefix + "排名"], [joined ? "更新成绩" : "提交成绩", prefix + "提交排名"]];
	if (joined) row.push(["退出排名", prefix + "退出排名"]);
	return row;
}

export { libraryReply, missingUidReply, previewReply, sendRows, standingActions };