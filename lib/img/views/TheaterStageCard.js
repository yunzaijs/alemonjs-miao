import { Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/TheaterStageCard.tsx
function TheaterStageCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(Page, {
		title: "幻想真境剧诗",
		tag: "舞台资料",
		kind: "theater-stage",
		meta: d.month.slice(0, 4) + " 年 " + Number(d.month.slice(4)) + " 月",
		footer: "Nanoka · 当期最高难度敌人预览"
	}, /* @__PURE__ */ React.createElement("div", { style: {
		padding: 24,
		borderRadius: "14px 56px 14px 14px",
		background: "radial-gradient(ellipse at top left,#744673,transparent 65%),linear-gradient(145deg,#352045,#21203d)",
		color: "#fbf0df"
	} }, /* @__PURE__ */ React.createElement("div", { style: {
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
		borderBottom: "1px solid #c3a78177",
		paddingBottom: 17
	} }, /* @__PURE__ */ React.createElement("b", { style: {
		fontSize: 29,
		color: "#ffedc3"
	} }, "✦ 首领舞台"), /* @__PURE__ */ React.createElement("span", { style: {
		fontSize: 19,
		color: "#eed6a4"
	} }, "最高难度 · 档位 ", d.difficulty)), d.rows.filter((r) => !r.challenge).map((r) => /* @__PURE__ */ React.createElement("div", {
		key: r.act,
		style: {
			display: "grid",
			gridTemplateColumns: "100px 1fr 74px",
			alignItems: "center",
			gap: 16,
			padding: "23px 0",
			borderBottom: "1px solid #ffffff23",
			fontSize: 23,
			lineHeight: 1.6
		}
	}, /* @__PURE__ */ React.createElement("b", { style: {
		fontSize: 21,
		color: "#eecf94"
	} }, r.title), /* @__PURE__ */ React.createElement("b", { style: { color: "#fffaf1" } }, r.enemies.join("、")), /* @__PURE__ */ React.createElement("span", { style: {
		fontSize: 20,
		textAlign: "right"
	} }, "Lv.", r.level)))), d.rows.some((r) => r.challenge) && /* @__PURE__ */ React.createElement(Section, {
		title: "圣牌挑战",
		extra: "特殊舞台"
	}, d.rows.filter((r) => r.challenge).map((r) => /* @__PURE__ */ React.createElement("div", {
		key: r.act,
		style: {
			border: "4px double #ddcdb5",
			borderRadius: 15,
			background: "#f6f1e8",
			marginTop: 12,
			padding: "18px 22px",
			color: "#39475b",
			fontSize: 22,
			lineHeight: 1.65
		}
	}, /* @__PURE__ */ React.createElement("div", { style: {
		display: "flex",
		justifyContent: "space-between",
		color: "#896640",
		paddingBottom: 6
	} }, /* @__PURE__ */ React.createElement("b", null, r.title, " · 第 ", r.act, " 幕"), /* @__PURE__ */ React.createElement("b", null, "Lv.", r.level)), r.enemies.join("、")))));
}

export { TheaterStageCard as default };