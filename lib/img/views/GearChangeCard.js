import { Face, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/GearChangeCard.tsx
function GearChangeCard({ data: d }) {
	const rail = d.game === "sr";
	const box = {
		background: rail ? "#f2f2f2" : "#f6f1e8",
		border: rail ? "2px dashed #c7c8ca" : "4px double #e0d1b8",
		padding: "8px 20px",
		borderRadius: rail ? 4 : 16,
		color: "#39475b",
		fontSize: 20
	};
	const grid = {
		display: "grid",
		gridTemplateColumns: "1.55fr 1fr 1fr 1fr",
		textAlign: "right",
		gap: 9,
		padding: "13px 0",
		alignItems: "center"
	};
	const header = /* @__PURE__ */ React.createElement("div", { style: {
		...grid,
		fontSize: 17,
		color: "#806744"
	} }, /* @__PURE__ */ React.createElement("span", { style: { textAlign: "left" } }, "项目"), /* @__PURE__ */ React.createElement("span", null, "当前"), /* @__PURE__ */ React.createElement("span", null, "换装后"), /* @__PURE__ */ React.createElement("span", null, "变化"));
	const metric = (name, before, after, delta) => /* @__PURE__ */ React.createElement("div", {
		key: name,
		style: {
			...grid,
			borderTop: "1px solid #d9d5ce"
		}
	}, /* @__PURE__ */ React.createElement("span", { style: { textAlign: "left" } }, name), /* @__PURE__ */ React.createElement("span", null, before), /* @__PURE__ */ React.createElement("b", null, after), /* @__PURE__ */ React.createElement("span", { style: { color: delta.startsWith("-") ? "#ae4e46" : "#31745c" } }, delta));
	return /* @__PURE__ */ React.createElement(Page, {
		game: d.game,
		kind: "gear-change",
		title: d.name + " · 换装模拟",
		tag: "目标 Lv." + d.level,
		uid: d.uid,
		hero: /* @__PURE__ */ React.createElement(Face, {
			name: d.name,
			src: d.faceImg,
			star: d.rarity,
			game: d.game
		}),
		footer: "仅作估算 · 不改写面板或实际装备"
	}, /* @__PURE__ */ React.createElement(Section, {
		title: "替换部位",
		extra: d.swaps.length + " 项"
	}, /* @__PURE__ */ React.createElement("div", { style: box }, d.swaps.map((s, i) => /* @__PURE__ */ React.createElement("div", {
		key: s.slot,
		style: {
			borderTop: i ? "1px solid #d9d5ce" : "",
			display: "grid",
			gridTemplateColumns: "120px 1fr",
			padding: "14px 0",
			lineHeight: 1.5
		}
	}, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, s.slot), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 18,
		color: "#866642"
	} }, s.source)), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { style: { color: "#69717d" } }, s.before), /* @__PURE__ */ React.createElement("b", null, "→ ", s.after)))))), d.passive && /* @__PURE__ */ React.createElement("div", { style: {
		...box,
		marginTop: 12,
		padding: "16px 20px",
		fontWeight: 600
	} }, d.passive), /* @__PURE__ */ React.createElement(Section, { title: "面板变化" }, /* @__PURE__ */ React.createElement("div", { style: box }, header, d.metrics.map((m) => metric(m.name, m.before, m.after, m.delta)), metric(rail ? "遗器评分" : "圣遗物评分", d.score[0].toFixed(1), d.score[1].toFixed(1), (d.score[1] - d.score[0]).toFixed(1)))), d.hits.length > 0 && /* @__PURE__ */ React.createElement(Section, {
		title: "技能期望伤害",
		extra: "静态面板"
	}, /* @__PURE__ */ React.createElement("div", { style: box }, header, d.hits.map((h) => metric(h.name, String(h.before), String(h.after), String(h.after - h.before))))), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 18,
		lineHeight: 1.6,
		color: "#6a6770",
		marginTop: 16
	} }, "基于公开主副词条估算，套装与被动增益未完整重算。", !d.hits.length ? "当前技能倍率或面板数据不足，仅展示属性变化。" : ""));
}

export { GearChangeCard as default };