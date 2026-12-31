import HTML from "./HTML.js";
import { getCharacterFace } from "../../assets/character/index.js";
import _lvy_asset_19_default from "../../_virtual/_lvy-asset_19.js";
import _lvy_asset_18_default from "../../_virtual/_lvy-asset_18.js";
import _lvy_asset_17_default from "../../_virtual/_lvy-asset_17.js";
import React from "react";

// src/img/views/CardKit.tsx
const games = {
	gs: ["原神", _lvy_asset_19_default],
	sr: ["崩坏：星穹铁道", _lvy_asset_18_default],
	zzz: ["绝区零", _lvy_asset_17_default],
	bh3: ["崩坏3", ""],
	common: ["喵喵", _lvy_asset_19_default]
};
function Page({ game = "gs", title, tag, meta, uid, children, kind, hero, footer, scene, compact = false }) {
	const [label, cover] = games[game] ?? games.gs;
	return /* @__PURE__ */ React.createElement(HTML, {
		game,
		style: { width: "780px" },
		className: "folio " + kind + (compact ? " compact" : "")
	}, /* @__PURE__ */ React.createElement("main", { style: { "--scene": "url(" + encodeURI(scene ?? cover).replaceAll("(", "%28").replaceAll(")", "%29") + ")" } }, /* @__PURE__ */ React.createElement("header", { className: "cover" }, /* @__PURE__ */ React.createElement("div", { className: "strap" }, /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("i", null), label), /* @__PURE__ */ React.createElement("span", null, tag)), /* @__PURE__ */ React.createElement("div", { className: "identity" }, hero, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h1", null, title), meta && /* @__PURE__ */ React.createElement("div", { className: "meta" }, meta), uid && /* @__PURE__ */ React.createElement("div", { className: "uid" }, "UID ", uid)))), /* @__PURE__ */ React.createElement("article", null, children), /* @__PURE__ */ React.createElement("footer", null, /* @__PURE__ */ React.createElement("span", null, footer), /* @__PURE__ */ React.createElement("b", null, "MIAO / ALemonJS"))));
}
function Section({ title, extra, children, styleName = "" }) {
	return /* @__PURE__ */ React.createElement("section", { className: styleName }, /* @__PURE__ */ React.createElement("h2", null, /* @__PURE__ */ React.createElement("i", null), title, /* @__PURE__ */ React.createElement("small", null, extra)), children);
}
function Metrics({ items }) {
	return /* @__PURE__ */ React.createElement("div", { className: "metrics" }, items.map(([label, value]) => /* @__PURE__ */ React.createElement("div", { key: label }, /* @__PURE__ */ React.createElement("b", null, value ?? "—"), /* @__PURE__ */ React.createElement("span", null, label))));
}
function Face({ name, src, game = "gs", star, mark, square = false }) {
	const img = src?.trim() ? src : (game === "sr" || game === "gs" || game === "zzz") && getCharacterFace(game, name);
	return /* @__PURE__ */ React.createElement("span", {
		className: "face" + (square ? " square" : ""),
		"data-star": star
	}, img ? /* @__PURE__ */ React.createElement("img", { src: img }) : /* @__PURE__ */ React.createElement("strong", null, name?.slice(0, 1) || "◇"), mark !== void 0 && mark !== null && /* @__PURE__ */ React.createElement("b", null, mark));
}
function Gauge({ value, max = 100 }) {
	return /* @__PURE__ */ React.createElement("div", { className: "gauge" }, /* @__PURE__ */ React.createElement("div", { style: { width: Math.min(100, Math.max(0, 100 * value / (max || 1))) + "%" } }));
}
function Empty({ children }) {
	return /* @__PURE__ */ React.createElement("div", { className: "empty" }, /* @__PURE__ */ React.createElement("svg", {
		width: "96",
		height: "80",
		viewBox: "0 0 96 80",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: "2"
	}, /* @__PURE__ */ React.createElement("path", { d: "M8 24Q28 17 48 30Q68 17 88 24V65Q66 60 48 72Q30 60 8 65Z M48 30V72M14 30V58Q29 55 41 63M82 30V58Q67 55 55 63" }), /* @__PURE__ */ React.createElement("path", {
		fill: "currentColor",
		stroke: "none",
		d: "M48 0Q49 12 61 13Q49 14 48 26Q47 14 35 13Q47 12 48 0M69 2L71 9L78 11L71 13L69 20L67 13L60 11L67 9Z"
	})), children);
}
function Gear({ avatar, game }) {
	const w = avatar.weapon, arts = avatar.artifacts ?? [];
	return /* @__PURE__ */ React.createElement("div", { className: "gear" }, w && /* @__PURE__ */ React.createElement("div", { className: "equip" }, /* @__PURE__ */ React.createElement(Face, {
		src: w.icon,
		game: "item",
		name: w.name,
		star: w.rarity,
		square: true,
		mark: "精" + w.affix
	}), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, w.name), /* @__PURE__ */ React.createElement("small", null, "Lv.", w.level))), arts.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "slots" }, Array.from({ length: game === "sr" ? 6 : 5 }, (_, i) => {
		const art = arts.find((a) => Number(a.pos) === i + 1);
		return art ? /* @__PURE__ */ React.createElement("div", { key: i }, /* @__PURE__ */ React.createElement(Face, {
			name: art.name || art.setName,
			game: "item",
			src: art.icon,
			star: art.rarity
		}), /* @__PURE__ */ React.createElement("b", null, "+", art.level)) : /* @__PURE__ */ React.createElement("div", { key: i }, /* @__PURE__ */ React.createElement("span", { className: "vacant" }, "◇"), /* @__PURE__ */ React.createElement("b", null, "—"));
	})));
}
function clean(value) {
	return value?.replace(/<[^>]*>/g, "").replace(/\\n/g, "\n") ?? "";
}

export { Empty, Face, Gauge, Gear, Metrics, Page, Section, clean };