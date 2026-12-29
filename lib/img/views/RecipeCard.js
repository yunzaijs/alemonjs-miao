import { Face, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/RecipeCard.tsx
function RecipeCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(Page, {
		game: "gs",
		title: d.title,
		tag: d.tag,
		meta: d.meta,
		kind: "materials",
		footer: d.footer
	}, /* @__PURE__ */ React.createElement(Section, {
		title: d.tag === "摹本摆设" ? "摆设明细" : "所需材料",
		extra: d.items.length + " 种"
	}, /* @__PURE__ */ React.createElement("div", {
		className: "paper",
		style: {
			display: "grid",
			gridTemplateColumns: "1fr 1fr",
			padding: "6px 22px",
			columnGap: 24
		}
	}, d.items.map((a, i) => /* @__PURE__ */ React.createElement("div", {
		key: i,
		style: {
			display: "flex",
			alignItems: "center",
			gap: 12,
			padding: "18px 0",
			borderBottom: "1px solid #e3d5be"
		}
	}, /* @__PURE__ */ React.createElement(Face, {
		game: "item",
		src: a.icon,
		name: a.name,
		square: true
	}), /* @__PURE__ */ React.createElement("strong", { style: {
		flex: 1,
		fontSize: 22
	} }, a.name), /* @__PURE__ */ React.createElement("strong", { style: {
		fontSize: 24,
		color: "#94632f"
	} }, "×", a.num))))));
}

export { RecipeCard as default };