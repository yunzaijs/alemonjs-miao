import { Empty, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/TarotExchangeCard.tsx
function TarotExchangeCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(Page, {
		kind: "tarot-exchange",
		title: "月谕圣牌交换",
		tag: "本群匹配",
		meta: d.display,
		footer: "登记有效 30 天 · 可随时撤回 · 请在游戏内确认"
	}, /* @__PURE__ */ React.createElement("div", { style: {
		background: "radial-gradient(ellipse at top right,#685180,#2a233f)",
		padding: "24px 28px",
		color: "#fae7c0",
		borderRadius: 18,
		fontSize: 22,
		lineHeight: 1.8
	} }, /* @__PURE__ */ React.createElement("div", null, "✦ ", d.offer ? "声明提供 · " + d.offer : "重复卡 · " + (d.give.join("、") || "暂无")), /* @__PURE__ */ React.createElement("div", { style: { color: "#fff" } }, "待收集 · ", d.need.join("、") || "已集齐"), d.offer && /* @__PURE__ */ React.createElement("div", { style: { fontSize: 17 } }, "按提供的卡名查找，未核验是否有重复卡。")), /* @__PURE__ */ React.createElement(Section, {
		title: "可互换的群友 · " + d.count,
		extra: d.label
	}, d.items.length ? d.items.map((r) => /* @__PURE__ */ React.createElement("div", {
		key: r.display,
		style: {
			marginBottom: 14,
			background: "#f6f1e8",
			borderRadius: 14,
			padding: "16px 22px",
			border: "2px solid #ddcfb7",
			fontSize: 22
		}
	}, /* @__PURE__ */ React.createElement("b", { style: { color: "#424d63" } }, r.display), /* @__PURE__ */ React.createElement("div", { style: {
		borderTop: "1px solid #e2d4c1",
		marginTop: 10,
		paddingTop: 10,
		display: "grid",
		gridTemplateColumns: "90px 1fr",
		gap: 8
	} }, /* @__PURE__ */ React.createElement("span", { style: { color: "#946934" } }, "我给出"), /* @__PURE__ */ React.createElement("span", null, r.give.join("、")), /* @__PURE__ */ React.createElement("span", { style: { color: "#526c80" } }, "我换回"), /* @__PURE__ */ React.createElement("span", null, r.receive.join("、"))))) : /* @__PURE__ */ React.createElement(Empty, null, d.reason)));
}

export { TarotExchangeCard as default };