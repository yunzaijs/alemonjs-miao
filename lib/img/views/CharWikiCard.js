import { Empty, Face, Page, Section, clean } from "./CardKit.js";
import { Lore } from "./AtlasCard.js";
import React from "react";

// src/img/views/CharWikiCard.tsx
function CharWikiCard({ data: d }) {
	const g = d.gsData;
	const title = {
		wiki: "角色资料",
		talent: "天赋详解",
		cons: "命之座"
	}[d.mode];
	return /* @__PURE__ */ React.createElement(Page, {
		kind: "wiki " + d.mode,
		title: d.name,
		tag: title,
		meta: [
			d.element,
			d.weaponType,
			"★".repeat(d.rarity)
		].join(" · "),
		hero: /* @__PURE__ */ React.createElement(Face, {
			name: d.name,
			src: d.faceImg,
			star: d.rarity
		})
	}, d.mode === "wiki" && /* @__PURE__ */ React.createElement(Section, { title: g?.title ?? title }, /* @__PURE__ */ React.createElement("div", { className: "paper passport" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, d.name), /* @__PURE__ */ React.createElement("small", null, d.abbr)), /* @__PURE__ */ React.createElement("div", null, [
		["所属", g?.allegiance],
		["生日", g?.birthday],
		["命之座", g?.astro],
		["中文配音", g?.cncv],
		["日文配音", g?.jpcv]
	].map(([k, val]) => /* @__PURE__ */ React.createElement("div", {
		key: k,
		className: "row"
	}, k, /* @__PURE__ */ React.createElement("b", null, val ?? "—"))))), g?.desc && /* @__PURE__ */ React.createElement("blockquote", null, clean(g.desc))), d.mode === "talent" && g && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Lore, {
		title: "战斗天赋",
		items: g.talents
	}), /* @__PURE__ */ React.createElement(Lore, {
		title: "固有天赋",
		items: g.passives
	})), d.mode === "cons" && g && /* @__PURE__ */ React.createElement(Lore, {
		title: g.astro || title,
		items: g.constellations
	}), !g && d.mode !== "wiki" && /* @__PURE__ */ React.createElement(Empty, null, "暂无收录详情"));
}

export { CharWikiCard as default };