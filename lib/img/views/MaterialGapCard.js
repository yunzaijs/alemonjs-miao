import { Face, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/MaterialGapCard.tsx
function MaterialGapCard({ name, face, full, data, plan }) {
	return /* @__PURE__ */ React.createElement(Page, {
		game: "sr",
		title: name,
		tag: plan ? "剩余缺口" : "材料缺口",
		kind: "material-gap",
		hero: /* @__PURE__ */ React.createElement(Face, {
			name,
			src: face,
			game: "sr"
		}),
		meta: plan ? plan.label : full ? "从零培养 · 晋阶、技能与节点解锁" : "从零培养 · 晋阶与技能"
	}, /* @__PURE__ */ React.createElement("style", null, ".gap-count{display:flex;background:#242329;color:white;padding:18px;border-radius:12px;text-align:center}.gap-count .gap-stat{flex:1;border-left:1px solid #ffffff30}.gap-count .gap-stat:first-child{border:none}.gap-count .gap-stat b{color:#fff;display:block;font-size:33px}.gap-count span{color:#e3ded6;font-size:18px}.gap-row{display:grid;grid-template-columns:minmax(0,1fr) repeat(3,102px);align-items:center;text-align:center;padding:11px 0;font-size:22px}.gap-row+ .gap-row{border-top:1px solid #d3d1cc}.gap-row .gap-label{display:flex;text-align:left;align-items:center;gap:10px;font-size:20px}.gap-row img,.gap-empty{width:48px;height:48px;border-radius:6px;flex:none}.gap-empty{display:grid;place-items:center;background:#ede7dd;color:#977940}.gap-row.head{color:#645b4b;font-size:18px}"), /* @__PURE__ */ React.createElement("div", { className: "gap-count" }, [
		["已足够", data.enough],
		["有缺口", data.lacking],
		["未返回", data.unknown]
	].map(([label, value]) => /* @__PURE__ */ React.createElement("div", {
		className: "gap-stat",
		key: label
	}, /* @__PURE__ */ React.createElement("b", null, value), /* @__PURE__ */ React.createElement("span", null, label)))), plan && plan.skills.length > 0 && /* @__PURE__ */ React.createElement(Section, {
		title: "技能目标",
		extra: "当前 → 目标"
	}, /* @__PURE__ */ React.createElement("div", {
		className: "paper",
		style: {
			display: "flex",
			padding: "18px 6px"
		}
	}, plan.skills.map(({ name, from, to }, i) => /* @__PURE__ */ React.createElement("div", {
		key: name,
		style: {
			flex: 1,
			textAlign: "center",
			borderLeft: i ? "1px dashed #c3bbaa" : "none"
		}
	}, /* @__PURE__ */ React.createElement("div", { style: {
		color: "#68615b",
		fontSize: 18
	} }, name), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 24,
		fontWeight: 700,
		marginTop: 6
	} }, from === to ? /* @__PURE__ */ React.createElement("span", { style: { color: "#747474" } }, to) : /* @__PURE__ */ React.createElement(React.Fragment, null, from, " ", /* @__PURE__ */ React.createElement("span", { style: { color: "#978568" } }, "→"), " ", /* @__PURE__ */ React.createElement("span", { style: { color: "#a55712" } }, to))))))), /* @__PURE__ */ React.createElement(Section, {
		title: "材料对照",
		extra: "已核对 " + data.known + " / " + data.rows.length + " 种"
	}, /* @__PURE__ */ React.createElement("div", {
		className: "paper",
		style: { padding: "10px 22px" }
	}, /* @__PURE__ */ React.createElement("div", { className: "gap-row head" }, /* @__PURE__ */ React.createElement("div", { className: "gap-label" }, "材料"), /* @__PURE__ */ React.createElement("span", null, plan ? "还需" : "总需求"), /* @__PURE__ */ React.createElement("span", null, "持有"), /* @__PURE__ */ React.createElement("span", null, "缺口")), data.rows.map((row) => /* @__PURE__ */ React.createElement("div", {
		className: "gap-row",
		key: row.id
	}, /* @__PURE__ */ React.createElement("div", { className: "gap-label" }, row.icon ? /* @__PURE__ */ React.createElement("img", { src: row.icon }) : /* @__PURE__ */ React.createElement("span", { className: "gap-empty" }, "◇"), row.name), /* @__PURE__ */ React.createElement("span", null, row.num), /* @__PURE__ */ React.createElement("span", null, row.owned ?? "—"), /* @__PURE__ */ React.createElement("b", { style: { color: row.gap === void 0 ? "#716d69" : row.gap ? "#ad5814" : "#347469" } }, row.gap === void 0 ? "未知" : row.gap || "足够"))))), /* @__PURE__ */ React.createElement("p", { style: {
		fontSize: 18,
		lineHeight: 1.65,
		color: "#605950",
		marginTop: 18
	} }, plan ? "手填进度，不计节点、经验、信用点与合成。" : "按满级总需求减去当前库存，未扣除已完成的培养进度，不折算合成。", "养成工具未返回的材料以「—」标记。"));
}

export { MaterialGapCard as default };