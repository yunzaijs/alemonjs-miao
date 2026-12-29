import { Empty, Face, Metrics, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/TalentReport.tsx
function TalentReport({ data: d }) {
	return /* @__PURE__ */ React.createElement(Page, {
		game: "gs",
		title: d.own ? "本人面板" : d.day + "天赋统计",
		tag: d.own ? "本人授权" : "角色培养",
		kind: "materials",
		meta: d.total + " 名角色 · " + d.missing + " 人资料不全 · " + d.page + " / " + d.pages + " 页",
		footer: (d.at ? d.at + " 北京时间 · " : "") + "按接口返回的主动天赋等级合计排序，可能含命座加成。横线表示未获取。"
	}, /* @__PURE__ */ React.createElement(Metrics, { items: [
		["1–6 级", d.distribution[0]],
		["7–9 级", d.distribution[1]],
		["10 级以上", d.distribution[2]]
	] }), !d.items.length ? /* @__PURE__ */ React.createElement(Empty, null, "未匹配到该日秘境对应的角色") : /* @__PURE__ */ React.createElement(Section, {
		title: "天赋等级",
		extra: "普攻 · 战技 · 爆发"
	}, /* @__PURE__ */ React.createElement("div", {
		className: "paper",
		style: { padding: "0 20px" }
	}, d.items.map((a) => /* @__PURE__ */ React.createElement("div", {
		key: a.name,
		style: {
			display: "grid",
			gridTemplateColumns: "92px 1fr repeat(3,78px)",
			gap: 10,
			alignItems: "center",
			padding: "12px 0",
			borderBottom: "1px solid #dacaaf"
		}
	}, /* @__PURE__ */ React.createElement(Face, {
		game: "gs",
		src: a.icon,
		name: a.name,
		star: a.rarity,
		mark: a.level
	}), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, a.name), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 18,
		color: "#826340"
	} }, d.own ? (typeof a.rank === "number" ? a.rank + "命 · " : "") + a.weapon : a.book ?? "材料待补充")), a.levels.map((v, i) => /* @__PURE__ */ React.createElement("b", {
		key: i,
		style: {
			textAlign: "center",
			fontSize: 29,
			background: v && v >= 10 ? "#ead4a5" : "#fffcf6",
			borderRadius: 10,
			padding: 9
		}
	}, v ?? "—")))))));
}

export { TalentReport as default };