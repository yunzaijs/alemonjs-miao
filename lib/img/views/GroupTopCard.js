import { criticalStats } from "../../model/miao/profileRank.js";
import { scoreCharacterArtifacts } from "../../model/miao/artisMark.js";
import { Face, Gear, Metrics, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/GroupTopCard.tsx
const TYPE_LABELS = {
	mark: "圣遗物评分",
	crit: "双暴"
};
function GroupTopCard({ data }) {
	const { avatar, game, uid, type } = data;
	const artScore = scoreCharacterArtifacts(avatar);
	const typeLabel = TYPE_LABELS[type] ?? type;
	const consLabel = game === "sr" ? "星魂" : "命座";
	const { critRate, critDmg, crit } = criticalStats(avatar);
	return /* @__PURE__ */ React.createElement(Page, {
		title: avatar.name,
		game,
		uid,
		kind: "champion",
		footer: "榜首按提交时的分数确定 · 配装来自当前展示柜",
		tag: "群内最强 · " + (game === "sr" && type === "mark" ? "遗器评分" : typeLabel),
		meta: "Lv." + avatar.level + " · " + avatar.element + " · " + consLabel + " " + avatar.cons
	}, /* @__PURE__ */ React.createElement("div", { className: "laurel" }, /* @__PURE__ */ React.createElement(Face, {
		game,
		name: avatar.name,
		src: avatar.icon,
		star: avatar.rarity
	}), /* @__PURE__ */ React.createElement("b", null, "NO. ", data.rank || 1)), /* @__PURE__ */ React.createElement(Metrics, { items: [
		["提交时分数", data.submitted === void 0 ? "—" : data.submitted.toFixed(1) + (type === "crit" ? "%" : "")],
		["当前加权合计", artScore.artifacts.length ? artScore.totalMark.toFixed(1) + " · " + artScore.grade.grade : "—"],
		["当前双暴合计", crit === void 0 ? "—" : crit.toFixed(1) + "%"]
	] }), /* @__PURE__ */ React.createElement(Section, {
		title: "当前配装",
		extra: crit === void 0 ? "双暴数据不完整" : "暴击率 " + critRate + "% · 暴击伤害 " + critDmg + "%"
	}, /* @__PURE__ */ React.createElement("div", { className: "paper" }, /* @__PURE__ */ React.createElement(Gear, {
		avatar,
		game
	}))));
}

export { GroupTopCard as default };