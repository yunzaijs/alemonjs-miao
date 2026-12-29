import { Face, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/ConstellationCard.tsx
function ConstellationCard({ data: d }) {
	const columns = {
		display: "grid",
		gridTemplateColumns: "205px repeat(7,1fr)",
		alignItems: "center",
		textAlign: "center"
	};
	return /* @__PURE__ */ React.createElement(Page, {
		kind: "constellations",
		title: d.title,
		tag: "社区统计 · 角色练度",
		meta: [d.version, d.update].filter(Boolean).join(" · "),
		footer: "Lelaer 社区样本 · 百分比经四舍五入"
	}, /* @__PURE__ */ React.createElement(Section, {
		title: d.index < 0 ? "按平均命座排序" : "恰好 " + d.index + " 命的样本占比",
		extra: d.label
	}, /* @__PURE__ */ React.createElement("div", { style: {
		background: "#f5efe6",
		borderRadius: 16,
		border: "2px solid #e3d8c4",
		overflow: "hidden"
	} }, /* @__PURE__ */ React.createElement("div", { style: {
		...columns,
		background: "#424e65",
		color: "#fff8ea",
		padding: "14px 4px",
		fontSize: 18
	} }, /* @__PURE__ */ React.createElement("b", { style: { color: "#fff8ea" } }, "角色 / 样本数"), Array.from({ length: 7 }, (_, n) => /* @__PURE__ */ React.createElement("b", {
		key: n,
		style: { color: n === d.index ? "#ffdb86" : "#fff8ea" }
	}, n, " 命"))), d.list.map((r, i) => /* @__PURE__ */ React.createElement("div", {
		key: r.name,
		style: {
			...columns,
			background: i % 2 ? "#fffcf7" : "transparent",
			padding: "10px 4px"
		}
	}, /* @__PURE__ */ React.createElement("div", { style: {
		display: "flex",
		alignItems: "center",
		textAlign: "left",
		gap: 9,
		paddingLeft: 8
	} }, /* @__PURE__ */ React.createElement(Face, {
		name: r.name,
		src: r.faceImg,
		star: r.star
	}), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", { style: {
		fontSize: r.name.length > 5 ? 16 : 20,
		color: "#36435b"
	} }, r.name), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 16,
		color: "#886744"
	} }, r.count.toLocaleString("zh-CN")))), r.rates.map((v, n) => {
		const focus = d.index === n || d.index < 0 && v === Math.max(...r.rates);
		return /* @__PURE__ */ React.createElement("div", {
			key: n,
			style: {
				fontSize: 18,
				fontWeight: focus ? 800 : 500,
				padding: "11px 0",
				color: focus ? "#fff" : "#434e62",
				borderRadius: 8,
				background: focus ? "#8c6438" : "rgba(196,157,93," + v / 180 + ")"
			}
		}, v, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 13 } }, "%"));
	}))))));
}

export { ConstellationCard as default };