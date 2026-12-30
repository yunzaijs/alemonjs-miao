import { Empty, Face, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/RankListCard.tsx
function RankListCard({ data: d }) {
	const mark = d.type === "mark";
	return /* @__PURE__ */ React.createElement(Page, {
		title: d.charName,
		hero: /* @__PURE__ */ React.createElement(Face, {
			src: d.faceImg,
			name: d.charName,
			game: d.game
		}),
		tag: d.submitted ? "已提交 · 群内排行" : "群内排行榜",
		kind: "league",
		footer: d.submitted ? "UID 和分数已在本群公开，可随时撤回。" : "/" + (d.game === "sr" ? "星铁" : "原神") + d.charName + "提交排名　公开 UID 和分数 · 退出排名可撤回",
		game: d.game,
		meta: [d.charElement, mark ? d.game === "sr" ? "遗器评分" : "圣遗物评分" : "双暴"].filter(Boolean).join(" · ")
	}, /* @__PURE__ */ React.createElement(Section, {
		title: mark ? "加权词条合计" : "暴击率与暴击伤害之和",
		extra: "展示 " + d.entries.length + " 人"
	}, d.entries.length ? /* @__PURE__ */ React.createElement("div", { className: "paper" }, d.entries.map((r) => /* @__PURE__ */ React.createElement("div", {
		className: "line",
		key: r.uid
	}, /* @__PURE__ */ React.createElement("strong", {
		className: "medal",
		"data-place": r.rank
	}, r.rank), /* @__PURE__ */ React.createElement("span", null, "UID ", r.uid), /* @__PURE__ */ React.createElement("b", null, r.score.toFixed(1), mark ? " 分" : "%")))) : /* @__PURE__ */ React.createElement(Empty, null, "暂无上榜记录")));
}

export { RankListCard as default };