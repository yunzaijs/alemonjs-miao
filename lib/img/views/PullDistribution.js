import { Section } from "./CardKit.js";
import React from "react";

// src/img/views/PullDistribution.tsx
function PullDistribution({ analysis: a, game }) {
	const z = game === "zzz";
	const color = z ? "#ffdf00" : game === "sr" ? "#c38630" : "#a57b4a";
	const n = a.samples;
	const rating = n < 3 ? "样本不足" : a.fiveStarAvg <= 40 ? "较早出金" : a.fiveStarAvg <= 65 ? "中段出金" : "较晚出金";
	return /* @__PURE__ */ React.createElement(Section, {
		title: z ? "S 级分布" : "出金分布",
		extra: n + " 段完整间隔"
	}, /* @__PURE__ */ React.createElement("div", {
		className: "paper",
		style: {
			padding: 24,
			...z ? {
				background: "#28292b",
				color: "#fff",
				borderRadius: 16
			} : {}
		}
	}, /* @__PURE__ */ React.createElement("div", { style: {
		display: "flex",
		alignItems: "baseline",
		gap: 15,
		marginBottom: 22
	} }, /* @__PURE__ */ React.createElement("b", { style: {
		color,
		fontSize: 34
	} }, rating), /* @__PURE__ */ React.createElement("span", null, n ? "平均 " + a.fiveStarAvg + " 抽" : "暂无完整间隔"), !!n && /* @__PURE__ */ React.createElement("b", { style: { marginLeft: "auto" } }, "最快 ", a.best, " 抽")), a.bins.map((count, i) => /* @__PURE__ */ React.createElement("div", {
		key: i,
		style: {
			display: "grid",
			gridTemplateColumns: "125px 1fr 65px 76px",
			alignItems: "center",
			gap: 12,
			margin: "13px 0",
			fontSize: 21
		}
	}, /* @__PURE__ */ React.createElement("span", null, [
		"1–20",
		"21–40",
		"41–60",
		"61–75",
		"76+"
	][i], " 抽"), /* @__PURE__ */ React.createElement("div", { style: {
		background: z ? "#141414" : "#0001",
		borderRadius: 8,
		overflow: "hidden"
	} }, /* @__PURE__ */ React.createElement("div", { style: {
		width: 100 * count / (n || 1) + "%",
		height: 16,
		background: color,
		borderRadius: 8
	} })), /* @__PURE__ */ React.createElement("b", { style: { textAlign: "right" } }, count, " 次"), /* @__PURE__ */ React.createElement("span", { style: { textAlign: "right" } }, n ? Math.round(100 * count / n) + "%" : "—"))), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 17,
		lineHeight: 1.65,
		opacity: .8,
		marginTop: 18
	} }, "仅统计同池相邻出金之间的记录，最早一段和当前垫抽除外。", /* @__PURE__ */ React.createElement("br", null), "满 3 段按均值分档，≤40 抽较早，41–65 抽中段，超过 65 抽较晚。")));
}

export { PullDistribution };