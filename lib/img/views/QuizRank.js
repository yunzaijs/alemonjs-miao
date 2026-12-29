import { Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/QuizRank.tsx
function QuizRank({ data: d, game }) {
	const rail = game === "sr", gold = rail ? "#ffc758" : "#dfc395", ink = rail ? "#222226" : "#374359";
	return /* @__PURE__ */ React.createElement(Page, {
		game,
		kind: "trivia",
		title: "猜角色排名",
		tag: d.period + "榜",
		meta: d.range + " · 北京时间"
	}, /* @__PURE__ */ React.createElement("div", { style: {
		background: ink,
		color: "white",
		borderRadius: rail ? 4 : 18,
		padding: "25px 10px",
		display: "flex",
		textAlign: "center"
	} }, [
		[d.rank || "—", "我的名次"],
		[d.score, "我的积分"],
		[d.count, "得分人数"]
	].map(([v, k], i) => /* @__PURE__ */ React.createElement("div", {
		key: k,
		style: {
			flex: 1,
			borderLeft: i ? "1px solid #ffffff40" : ""
		}
	}, /* @__PURE__ */ React.createElement("b", { style: {
		display: "block",
		fontSize: 40,
		color: i === 1 ? gold : "white"
	} }, v), /* @__PURE__ */ React.createElement("span", { style: {
		fontSize: 21,
		color: "#e3e4e9"
	} }, k)))), /* @__PURE__ */ React.createElement(Section, {
		title: "本群积分榜",
		extra: "前 10 位 · 同分并列"
	}, /* @__PURE__ */ React.createElement("div", { style: {
		background: rail ? "#efeff1" : "#f6f1e9",
		border: rail ? "2px dashed #c6c6ca" : "4px double #dccbad",
		borderRadius: rail ? 4 : 16,
		padding: 16,
		color: ink
	} }, !d.count && /* @__PURE__ */ React.createElement("div", { style: {
		padding: "40px 0",
		textAlign: "center",
		fontSize: 25
	} }, "本期还没有人得分，答对首题即可上榜"), d.rows.map((r, i) => /* @__PURE__ */ React.createElement("div", {
		key: i,
		style: {
			display: "flex",
			alignItems: "center",
			gap: 20,
			padding: "13px 18px",
			fontSize: 24,
			background: r.mine ? gold : "#ffffffdb",
			marginTop: i ? 7 : 0,
			borderRadius: rail ? 2 : 10
		}
	}, /* @__PURE__ */ React.createElement("b", { style: {
		width: 44,
		textAlign: "center",
		color: r.place <= 3 ? "#85531e" : ink
	} }, String(r.place).padStart(2, "0")), /* @__PURE__ */ React.createElement("span", { style: { flex: 1 } }, r.label, r.mine ? "  ·  我" : ""), /* @__PURE__ */ React.createElement("b", null, r.points, " 分"))))), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 21,
		textAlign: "center",
		color: ink,
		marginTop: 18
	} }, "每题仅首位答对者得分 · 普通 +1 · 困难 +2"));
}

export { QuizRank as default };