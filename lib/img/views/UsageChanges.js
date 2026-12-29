import { Face, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/UsageChanges.tsx
function UsageChanges({ data: d }) {
	const grid = {
		display: "grid",
		gridTemplateColumns: "1fr 116px 116px 146px",
		alignItems: "center",
		textAlign: "right",
		fontSize: 21,
		padding: "8px 16px"
	};
	return /* @__PURE__ */ React.createElement(Page, {
		kind: "usage-change",
		title: (d.subject ?? "深渊") + "使用率变化",
		tag: "社区样本",
		meta: d.version + " · " + d.caption,
		footer: d.update,
		compact: true
	}, /* @__PURE__ */ React.createElement(Section, {
		title: "两期对比",
		extra: "按变化幅度排序"
	}, /* @__PURE__ */ React.createElement("div", { className: "paper" }, /* @__PURE__ */ React.createElement("div", { style: {
		...grid,
		color: "#7f694b",
		background: "#ece4d6"
	} }, /* @__PURE__ */ React.createElement("span", { style: { textAlign: "left" } }, "角色"), /* @__PURE__ */ React.createElement("span", null, "上期"), /* @__PURE__ */ React.createElement("span", null, "本期"), /* @__PURE__ */ React.createElement("span", null, "变化 / 百分点")), d.list.map((r) => /* @__PURE__ */ React.createElement("div", {
		key: r.name,
		style: {
			...grid,
			borderBottom: "1px solid #e5dbcc"
		}
	}, /* @__PURE__ */ React.createElement("span", { style: {
		display: "flex",
		gap: 12,
		alignItems: "center",
		textAlign: "left"
	} }, /* @__PURE__ */ React.createElement("div", { style: { "--d": "52px" } }, /* @__PURE__ */ React.createElement(Face, {
		name: r.name,
		src: r.faceImg,
		star: r.star,
		square: true
	})), /* @__PURE__ */ React.createElement("b", null, r.name)), /* @__PURE__ */ React.createElement("span", { style: { color: "#797368" } }, r.previous.toFixed(1), "%"), /* @__PURE__ */ React.createElement("b", null, r.rate.toFixed(1), "%"), /* @__PURE__ */ React.createElement("b", { style: { color: r.delta > 0 ? "#367d66" : r.delta < 0 ? "#b55744" : "#777" } }, r.delta > 0 ? "+" : "", r.delta.toFixed(1)))))));
}

export { UsageChanges as default };