import { Empty, Face, Metrics, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/PersonalMaterials.tsx
function PersonalMaterials({ data: d }) {
	return /* @__PURE__ */ React.createElement(Page, {
		game: "gs",
		title: "我的" + d.day + "素材",
		tag: d.label + " · 秘境",
		kind: "materials",
		meta: "国服 04:00 换日 · 第 " + d.page + " / " + d.pages + " 页",
		footer: "按角色天赋和未满级装备匹配，仅供刷取参考，未扣除背包库存。"
	}, /* @__PURE__ */ React.createElement(Metrics, { items: [
		["适用角色", d.characters],
		["已装备武器", d.equipped],
		["开放秘境", d.domains]
	] }), !d.groups.length && /* @__PURE__ */ React.createElement(Empty, null, "当日暂无匹配的角色或武器材料"), d.groups.map((g, i) => /* @__PURE__ */ React.createElement(Section, {
		key: i,
		title: g.domain,
		extra: g.weapon ? "武器突破" : "天赋培养"
	}, /* @__PURE__ */ React.createElement("div", {
		className: "paper",
		style: {
			display: "flex",
			alignItems: "center",
			gap: 18,
			padding: 18
		}
	}, /* @__PURE__ */ React.createElement("div", { style: {
		width: 156,
		textAlign: "center",
		fontSize: 20,
		color: "#926a43",
		fontWeight: 700
	} }, g.icon ? /* @__PURE__ */ React.createElement("img", {
		width: 78,
		height: 78,
		style: {
			display: "block",
			margin: "0 auto 6px"
		},
		src: g.icon
	}) : /* @__PURE__ */ React.createElement("div", { style: { fontSize: 34 } }, "✦"), g.name), /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: "repeat(5,1fr)",
		flex: 1,
		borderLeft: "1px solid #cfba98",
		paddingLeft: 9
	} }, g.members.map((a) => /* @__PURE__ */ React.createElement("div", {
		key: a.name,
		style: {
			textAlign: "center",
			fontSize: 18
		}
	}, /* @__PURE__ */ React.createElement(Face, {
		name: a.name,
		game: "gs",
		src: a.icon,
		star: a.rarity,
		mark: g.weapon ? a.weapon.level : a.level
	}), /* @__PURE__ */ React.createElement("div", { style: {
		marginTop: 6,
		fontWeight: 700
	} }, a.name), g.weapon && /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 16,
		color: "#916d48"
	} }, a.weapon.name))))))));
}

export { PersonalMaterials as default };