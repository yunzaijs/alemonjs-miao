import { Face, Page } from "./CardKit.js";
import React from "react";

// src/img/views/AvatarCard.tsx
function AvatarCard({ data: d }) {
	const a = d.avatar, zzz = d.game === "zzz", sr = d.game === "sr";
	const rank = (x) => (x.actived_constellation_num ?? 0) + (sr ? "魂" : zzz ? "影" : "命");
	return /* @__PURE__ */ React.createElement(Page, {
		game: d.game,
		kind: "portrait-card",
		tag: d.title,
		title: a.name,
		uid: d.uid,
		meta: [
			a.element,
			"Lv." + a.level,
			rank(a)
		].join(" · ")
	}, /* @__PURE__ */ React.createElement("div", { className: "portrait-stage" }, /* @__PURE__ */ React.createElement("div", { className: "orbit" }), a.image ? /* @__PURE__ */ React.createElement("img", { src: a.image }) : /* @__PURE__ */ React.createElement(Face, {
		name: a.name,
		game: d.game,
		src: a.icon,
		star: a.rarity
	})), /* @__PURE__ */ React.createElement("div", { className: "paper row" }, /* @__PURE__ */ React.createElement("div", null, a.fetter > 0 && /* @__PURE__ */ React.createElement("b", null, "好感等级 ", a.fetter), /* @__PURE__ */ React.createElement("h3", null, "★".repeat(Math.min(5, Math.max(0, a.rarity))))), a.weapon && /* @__PURE__ */ React.createElement("div", { className: "pair" }, /* @__PURE__ */ React.createElement(Face, {
		square: true,
		name: a.weapon.name,
		src: a.weapon.icon,
		game: "item",
		star: a.weapon.rarity
	}), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, a.weapon.name), /* @__PURE__ */ React.createElement("small", null, "Lv.", a.weapon.level, " · 精炼 ", a.weapon.affix_level)))));
}

export { AvatarCard as default };