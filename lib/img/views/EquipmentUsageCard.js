import { Empty, Face, Gauge, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/EquipmentUsageCard.tsx
function EquipmentUsageCard({ data: d }) {
	const blocks = [{
		title: "武器使用率",
		items: d.weapons
	}, {
		title: "圣遗物套装使用率",
		items: d.sets
	}];
	if (d.setsFirst) blocks.reverse();
	return /* @__PURE__ */ React.createElement(Page, {
		kind: "equipment-usage",
		title: d.name + " · 配装统计",
		tag: "角色图鉴",
		hero: /* @__PURE__ */ React.createElement(Face, {
			name: d.name,
			src: d.faceImg,
			star: d.star
		}),
		meta: [d.version, d.update].filter(Boolean).join(" · "),
		footer: "Lelaer 社区样本 · 使用率仅供参考"
	}, blocks.map(({ title, items }) => /* @__PURE__ */ React.createElement(Section, {
		key: title,
		title,
		extra: "角色样本 " + d.count.toLocaleString("zh-CN")
	}, items.length ? /* @__PURE__ */ React.createElement("div", { style: {
		background: "#f5efe6",
		border: "2px solid #dfd3bd",
		borderRadius: 15,
		padding: "4px 22px"
	} }, items.map((item, i) => /* @__PURE__ */ React.createElement("div", {
		key: item.name,
		style: {
			display: "grid",
			gridTemplateColumns: "36px 74px 1fr 88px",
			gap: 12,
			alignItems: "center",
			padding: "14px 0",
			borderTop: i ? "1px solid #e6dac8" : ""
		}
	}, /* @__PURE__ */ React.createElement("b", { style: {
		fontSize: 22,
		color: i < 3 ? "#a47741" : "#87878d"
	} }, String(i + 1).padStart(2, "0")), /* @__PURE__ */ React.createElement("div", { style: {
		display: "flex",
		alignItems: "center",
		justifyContent: "center"
	} }, item.icons.length ? item.icons.map((src, n) => /* @__PURE__ */ React.createElement("img", {
		key: n,
		src,
		style: {
			width: item.icons.length > 1 ? 43 : 60,
			height: 60,
			objectFit: "contain",
			marginLeft: n ? -10 : 0
		}
	})) : /* @__PURE__ */ React.createElement("span", { style: {
		fontSize: 32,
		color: "#bd9e6f"
	} }, "✦")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", { style: {
		fontSize: item.name.length > 17 ? 18 : 21,
		color: "#414d64"
	} }, item.name), /* @__PURE__ */ React.createElement("div", { style: { marginTop: 8 } }, /* @__PURE__ */ React.createElement(Gauge, { value: item.rate }))), /* @__PURE__ */ React.createElement("b", { style: {
		textAlign: "right",
		color: "#825f3c",
		fontSize: 24
	} }, item.rate, "%")))) : /* @__PURE__ */ React.createElement(Empty, null, "暂无该项样本"))));
}

export { EquipmentUsageCard as default };