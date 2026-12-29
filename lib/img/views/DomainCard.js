import { Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/DomainCard.tsx
function DomainCard({ data: d, icons = {} }) {
	return /* @__PURE__ */ React.createElement(Page, {
		game: "gs",
		kind: "simulator",
		title: "圣遗物副本",
		tag: "喵喵工坊",
		meta: "每次模拟从两套圣遗物中等概率抽取一套"
	}, /* @__PURE__ */ React.createElement(Section, {
		title: "副本与掉落",
		extra: d.page + " / " + d.pages + " 页"
	}, /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gap: 13
	} }, d.items.map((x, i) => /* @__PURE__ */ React.createElement("div", {
		key: x.name,
		style: {
			padding: "16px 22px",
			background: "#f7f2ea",
			border: "4px double #ddceb6",
			borderRadius: 14,
			color: "#364156"
		}
	}, /* @__PURE__ */ React.createElement("div", { style: {
		display: "flex",
		gap: 13,
		alignItems: "center"
	} }, /* @__PURE__ */ React.createElement("b", { style: {
		color: "#987349",
		fontSize: 24
	} }, String(i + 1 + (d.page - 1) * 6).padStart(2, "0")), /* @__PURE__ */ React.createElement("b", { style: { fontSize: 26 } }, x.name), /* @__PURE__ */ React.createElement("span", { style: {
		marginLeft: "auto",
		color: "#865f31",
		fontSize: 19
	} }, x.aliases.join(" · "))), /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: "1fr 1fr",
		gap: 12,
		marginTop: 11
	} }, x.sets.map((name) => /* @__PURE__ */ React.createElement("div", {
		key: name,
		style: {
			display: "flex",
			alignItems: "center",
			gap: 10,
			background: "#fffaf3",
			padding: "5px 10px",
			minHeight: 56,
			fontSize: 21,
			borderRadius: 6
		}
	}, icons[name] ? /* @__PURE__ */ React.createElement("img", {
		src: icons[name],
		width: 46,
		height: 46,
		style: {
			objectFit: "contain",
			background: "#ecdfc8",
			borderRadius: 8
		},
		alt: ""
	}) : /* @__PURE__ */ React.createElement("span", { style: { color: "#b08e55" } }, "✦"), name))))))), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 20,
		color: "#6e583c",
		marginTop: 20
	} }, "指定副本用 /喵喵刷副本 绝缘 时之沙，指定套装用 /喵喵刷圣遗物 绝缘 时之沙。"));
}

export { DomainCard as default };