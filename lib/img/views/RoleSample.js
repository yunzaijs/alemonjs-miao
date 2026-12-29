import { Face, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/RoleSample.tsx
const count = (n) => n === void 0 ? "—" : n.toLocaleString("zh-CN");
const pct = (n) => n === void 0 ? "—" : n > 0 && n < .01 ? "<0.01%" : Number(n.toFixed(2)) + "%";
function RoleSample({ data: d }) {
	return /* @__PURE__ */ React.createElement(Page, {
		title: d.name + " · 社区统计",
		kind: "role-sample",
		tag: "公开样本",
		meta: "原神 · 角色使用情况",
		hero: /* @__PURE__ */ React.createElement(Face, {
			name: d.name,
			src: d.face,
			star: d.star
		}),
		footer: "提瓦特小助手 · 非官方样本，仅供参考"
	}, d.rows.map(({ sample: s, label }) => {
		const delta = s?.use_rate !== void 0 && s.previous !== void 0 ? Math.round((s.use_rate - s.previous) * 100) / 100 : void 0;
		return /* @__PURE__ */ React.createElement(Section, {
			key: label,
			title: label,
			extra: [s?.difficulty, s?.version].filter(Boolean).join(" · ")
		}, s ? /* @__PURE__ */ React.createElement("div", {
			className: "paper",
			style: {
				padding: "19px 22px",
				color: "#404a5a"
			}
		}, /* @__PURE__ */ React.createElement("div", { style: {
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between"
		} }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", { style: { fontSize: 21 } }, "使用率"), /* @__PURE__ */ React.createElement("div", { style: {
			color: "#946734",
			fontSize: 47,
			fontWeight: 800
		} }, pct(s.use_rate))), /* @__PURE__ */ React.createElement("div", { style: {
			textAlign: "right",
			fontSize: 19,
			lineHeight: 1.65
		} }, /* @__PURE__ */ React.createElement("div", null, "上期 ", pct(s.previous)), /* @__PURE__ */ React.createElement("b", { style: { color: delta === void 0 || delta === 0 ? "#7b7166" : delta > 0 ? "#25715d" : "#ae4843" } }, delta === void 0 ? "暂无两期对比" : (delta > 0 ? "+" : "") + delta.toFixed(1) + " 个百分点"))), /* @__PURE__ */ React.createElement("div", { style: {
			display: "grid",
			gridTemplateColumns: "repeat(3,1fr)",
			padding: "15px 0",
			background: "#ffffffb5",
			borderRadius: 9
		} }, [
			[
				"出场率",
				pct(s.appearance),
				"出场 " + count(s.appearances)
			],
			[
				"持有率",
				pct(s.own_rate),
				"持有 " + count(s.owned)
			],
			[
				"登场平均命座",
				s.collection === void 0 ? "—" : s.collection.toFixed(1) + " 命",
				"仅限登场角色"
			]
		].map(([k, v, sub], i) => /* @__PURE__ */ React.createElement("div", {
			key: k,
			style: {
				textAlign: "center",
				borderLeft: i ? "1px solid #dacdb9" : "none",
				fontSize: 19
			}
		}, k, /* @__PURE__ */ React.createElement("div", { style: {
			fontSize: 30,
			fontWeight: 700,
			margin: "5px 0"
		} }, v), /* @__PURE__ */ React.createElement("span", { style: {
			color: "#837562",
			fontSize: 17
		} }, sub)))), s.distribution && /* @__PURE__ */ React.createElement("div", { style: { marginTop: 18 } }, /* @__PURE__ */ React.createElement("b", { style: { fontSize: 19 } }, "登场命座分布"), /* @__PURE__ */ React.createElement("div", { style: {
			display: "grid",
			gridTemplateColumns: "repeat(7,1fr)",
			textAlign: "center",
			gap: 6,
			marginTop: 10
		} }, s.distribution.map((n, i) => /* @__PURE__ */ React.createElement("div", {
			key: i,
			style: { fontSize: 17 }
		}, /* @__PURE__ */ React.createElement("b", { style: { color: "#87633d" } }, pct(n)), /* @__PURE__ */ React.createElement("div", { style: {
			height: 55,
			display: "flex",
			alignItems: "end",
			justifyContent: "center",
			borderBottom: "1px solid #dfd2bf"
		} }, /* @__PURE__ */ React.createElement("div", { style: {
			width: 26,
			height: n ? Math.max(2, n * .55) : 0,
			borderRadius: "4px 4px 0 0",
			background: "linear-gradient(#c49a62,#e5c997)"
		} })), /* @__PURE__ */ React.createElement("div", { style: { marginTop: 5 } }, i, " 命"))))), /* @__PURE__ */ React.createElement("div", { style: {
			color: "#786b5b",
			fontSize: 17,
			marginTop: 15,
			display: "flex",
			justifyContent: "space-between"
		} }, /* @__PURE__ */ React.createElement("span", null, s.update), /* @__PURE__ */ React.createElement("b", null, "有效样本 ", count(s.sample)))) : /* @__PURE__ */ React.createElement("div", {
			className: "paper",
			style: {
				padding: 24,
				fontSize: 21
			}
		}, "暂无该角色的有效样本"));
	}), /* @__PURE__ */ React.createElement(Section, { title: "统计口径" }, /* @__PURE__ */ React.createElement("div", {
		className: "paper",
		style: {
			padding: "15px 22px",
			fontSize: 19,
			lineHeight: 1.7,
			color: "#574d40"
		}
	}, "使用率和持有率采用来源公布值。出场率按出场数除以有效样本数计算。两项挑战独立统计，平均命座只计登场角色。缺失值以「—」表示。")));
}

export { RoleSample as default };