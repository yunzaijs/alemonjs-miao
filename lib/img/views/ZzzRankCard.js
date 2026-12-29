import { Metrics, Page, Section } from "./CardKit.js";
import { modes } from "../../model/miao/zzzRank.js";
import React from "react";

// src/img/views/ZzzRankCard.tsx
const date = (sec) => (/* @__PURE__ */ new Date((sec + 28800) * 1e3)).toISOString().slice(0, 10).replaceAll("-", ".");
function ZzzRankCard({ data: d }) {
	const [name, rule] = modes[d.mode];
	const period = d.end ? d.start ? date(d.start) + " — " + date(d.end) : "截至 " + date(d.end) : "赛季独立统计";
	return /* @__PURE__ */ React.createElement(Page, {
		game: "zzz",
		kind: "challenges",
		title: name + " · 本群排名",
		tag: "群内挑战",
		meta: period,
		footer: "仅统计本群主动提交的成绩 · 可随时撤回"
	}, /* @__PURE__ */ React.createElement(Metrics, { items: [
		["参与人数", d.total],
		["我的排名", d.mine ? "第 " + d.mine.rank + " 名" : "未提交"],
		["我的成绩", d.mine?.label ?? "—"]
	] }), /* @__PURE__ */ React.createElement(Section, {
		title: "挑战榜",
		extra: rule
	}, /* @__PURE__ */ React.createElement("div", { style: {
		background: "#101111",
		border: "3px solid #444",
		borderRadius: 20,
		padding: 14
	} }, !d.total && /* @__PURE__ */ React.createElement("div", { style: {
		padding: 35,
		textAlign: "center",
		fontSize: 24,
		lineHeight: 2
	} }, "暂无本群成绩", /* @__PURE__ */ React.createElement("br", null), /* @__PURE__ */ React.createElement("b", { style: { color: "#ffdf00" } }, " /绝区零", name, "提交排名 ")), d.rows.map((r, i) => /* @__PURE__ */ React.createElement("div", {
		key: i,
		style: {
			display: "flex",
			alignItems: "center",
			gap: 18,
			padding: "15px 20px",
			marginTop: i ? 9 : 0,
			borderRadius: 12,
			background: r.mine ? "#413b18" : "#252626",
			border: r.mine ? "2px solid #ffdf00" : "2px solid transparent"
		}
	}, /* @__PURE__ */ React.createElement("b", { style: {
		background: r.rank <= 3 ? "#ffdf00" : "#454646",
		color: r.rank <= 3 ? "#111" : "white",
		padding: "5px 0",
		width: 62,
		textAlign: "center",
		fontSize: 28,
		borderRadius: 8,
		transform: "skewX(-7deg)"
	} }, String(r.rank).padStart(2, "0")), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 24,
		flex: 1
	} }, "UID ···· ", r.suffix, r.mine && /* @__PURE__ */ React.createElement("b", { style: {
		fontSize: 18,
		color: "#ffdf00",
		marginLeft: 12
	} }, "我")), /* @__PURE__ */ React.createElement("div", { style: { textAlign: "right" } }, /* @__PURE__ */ React.createElement("b", { style: {
		fontSize: 28,
		color: "#ffdf00"
	} }, r.label), r.detail && /* @__PURE__ */ React.createElement("div", { style: {
		color: "#ddd",
		fontSize: 19
	} }, r.detail)))))), /* @__PURE__ */ React.createElement("div", { style: {
		marginTop: 20,
		fontSize: 20,
		color: "#ccc"
	} }, "提交后公开成绩与 UID 末四位。再次提交会替换本人在本榜的记录。"));
}

export { ZzzRankCard as default };