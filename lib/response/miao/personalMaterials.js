import { getArtworkLoader } from "../../model/miao/artwork.js";
import { personalMaterials } from "../../model/miao/personalMaterials.js";
import { cardAvatars } from "../../model/miao/cardData.js";
import PersonalMaterials from "../../img/views/PersonalMaterials.js";
import { libraryReply, sendRows } from "./libraryReply.js";
import * as mhy from "alemonjs-mhy";
import { createEvent } from "alemonjs";
import { renderComponentIsHtmlToBuffer } from "jsxp";

// src/response/miao/personalMaterials.ts
var personalMaterials_default = async (e) => {
	const event = createEvent({
		event: e,
		selects: [
			"private.message.create",
			"message.create",
			"interaction.create",
			"private.interaction.create"
		]
	});
	const text = e.MessageText ?? "";
	const day = text.includes("明日") ? "明日" : "今日";
	const schedule = Reflect.get(mhy, "genshinMaterialSchedule");
	const fail = (s) => libraryReply(event, false, [["日程", "/原神" + day + "素材"], ["账号", "/米游社帮助"]], s);
	if (typeof schedule !== "function") return fail("请更新米哈游插件以读取秘境日程。");
	const userId = event.UserId;
	const uid = await mhy.getUserMainUid(userId, "gs");
	if (!uid) return fail("请先私聊机器人扫码登录并绑定原神角色。");
	const reply = await mhy.queryMihoyoApi({
		userId,
		game: "gs",
		api: "character",
		body: {}
	});
	if (!reply.success) return fail(reply.message ?? "角色列表暂不可用。");
	const roster = cardAvatars("gs", reply.data);
	if (!roster.length) return fail("暂未获取到角色，请检查登录状态。");
	const data = personalMaterials(schedule(day), roster, Number(text.match(/第(\d+)页/)?.[1] ?? 1));
	const prepare = getArtworkLoader(mhy);
	if (typeof prepare === "function") await Promise.allSettled([prepare(data.groups, "material"), prepare(data.groups.flatMap((g) => g.members).filter((a) => !a.icon?.startsWith("data:")), "gs")]);
	const buttons = [
		["今日", "/我的今日素材"],
		["明日", "/我的明日素材"],
		["日程", "/原神" + day + "素材"]
	];
	const nav = [];
	const cmd = "/我的" + day + "素材 第";
	if (data.page > 1) nav.push(["上一页", cmd + (data.page - 1) + "页"]);
	if (data.page < data.pages) nav.push(["下一页", cmd + (data.page + 1) + "页"]);
	const image = await renderComponentIsHtmlToBuffer(PersonalMaterials, { data: {
		...data,
		day
	} }).catch(() => false);
	if (reply.uid && reply.uid !== uid || await mhy.getUserMainUid(userId, "gs") !== uid) return fail("当前角色已切换，请重新查询。");
	return sendRows(event, image ? Promise.resolve(image) : false, [buttons, nav], data.groups.map((g) => g.domain + " · " + g.name + " " + g.members.map((a) => a.name).join("、")).join("\n") || "暂无匹配的秘境。");
};

export { personalMaterials_default as default };