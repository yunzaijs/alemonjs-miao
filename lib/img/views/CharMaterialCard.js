import { Face, Page, Section } from "./CardKit.js";
import Emblem from "./Emblem.js";
import React from "react";

// src/img/views/CharMaterialCard.tsx
function CharMaterialCard({ data: d }) {
	const m = d.gsData?.materials;
	const categories = [{
		title: "角色突破",
		items: [
			["元素宝石", m?.gem],
			["首领掉落", m?.boss],
			["区域特产", m?.specialty],
			["普通掉落", m?.normal]
		]
	}, {
		title: "天赋培养",
		items: [
			["天赋书", m?.talent],
			["周本掉落", m?.weekly],
			["普通掉落", m?.normal]
		]
	}];
	return /* @__PURE__ */ React.createElement(Page, {
		title: d.name,
		kind: "shopping",
		tag: "养成清单",
		meta: d.element + " · " + d.weaponType,
		hero: /* @__PURE__ */ React.createElement(Face, {
			name: d.name,
			src: d.faceImg,
			star: d.rarity
		})
	}, categories.map((c) => /* @__PURE__ */ React.createElement(Section, {
		key: c.title,
		title: c.title
	}, /* @__PURE__ */ React.createElement("div", { className: "paper supplies" }, c.items.map(([label, x], i) => /* @__PURE__ */ React.createElement("div", { key: i }, /* @__PURE__ */ React.createElement("i", null, x && d.materialIcons?.[x] ? /* @__PURE__ */ React.createElement("img", {
		style: {
			width: "100%",
			height: "100%",
			objectFit: "contain"
		},
		src: d.materialIcons[x]
	}) : /* @__PURE__ */ React.createElement(Emblem, { name: "素材" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("small", null, label), /* @__PURE__ */ React.createElement("strong", null, x ?? "未收录"))))))));
}

export { CharMaterialCard as default };