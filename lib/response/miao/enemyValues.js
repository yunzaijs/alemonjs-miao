import { renderComponentIsHtmlToBuffer } from "../../model/renderCard.js";
import { miaoRouteRules } from "../../constants/mihoyo.js";
import { enemyValues } from "../../model/miao/enemyValues.js";
import { targetLevel } from "../../model/miao/enemyLevel.js";
import EnemyValues from "../../img/views/EnemyValues.js";
import { libraryReply } from "./libraryReply.js";
import { createEvent } from "alemonjs";

// src/response/miao/enemyValues.ts
var enemyValues_default = async (e) => {
	const event = createEvent({
		event: e,
		selects: [
			"private.message.create",
			"private.interaction.create",
			"message.create",
			"interaction.create"
		]
	});
	const input = miaoRouteRules.enemyValues.exec(e.MessageText.trim())?.[1] ?? "";
	const data = enemyValues(input, await targetLevel(event, "gs"));
	if (typeof data === "string") return libraryReply(event, false, [["示例", "/原神敌人属性 无相之火 90级"]], data);
	const base = "/原神敌人属性 " + data.title + " " + data.level + "级";
	return libraryReply(event, renderComponentIsHtmlToBuffer(EnemyValues, { data }), [
		["敌人图鉴", "/原神敌人图鉴 " + data.title],
		["基础", base],
		["双人", base + " 2人"],
		["四人", base + " 4人"]
	], data.title + " Lv." + data.level + " 生命值 " + data.hp.text + " 攻击力 " + data.atk.text);
};

export { enemyValues_default as default };