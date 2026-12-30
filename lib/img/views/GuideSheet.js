import { Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/GuideSheet.tsx
function sheetText(sheet) {
	return [
		sheet.title + " · " + sheet.tag,
		sheet.meta,
		...sheet.groups.map((g) => ["【" + g.title + "】", ...g.rows.map(([a, b, c]) => [
			a,
			b,
			c
		].filter(Boolean).join("\n"))].join("\n\n")),
		sheet.footer
	].join("\n\n");
}
function GuideSheet({ data }) {
	const rail = data.game === "sr";
	const accent = rail ? "#79613c" : data.game === "gs" ? "#916941" : "#285d91";
	return /* @__PURE__ */ React.createElement(Page, {
		game: data.game ?? "common",
		kind: "manual",
		title: data.title,
		tag: data.tag,
		meta: data.meta,
		footer: data.footer
	}, /* @__PURE__ */ React.createElement("style", null, `.manual .step{display:flex;align-items:flex-start;gap:18px;padding:21px 22px;line-height:1.45}
 .manual .step+.step{border-top:1px solid #293c5621}
 .manual .stepnum{flex:0 0 42px;text-align:center;letter-spacing:1px;font-size:21px;line-height:38px;background:#ffffffbd;border:1px solid #41547524;border-radius:${rail ? "1px" : "12px"}}
 .manual .stepbody{flex:1;min-width:0;overflow-wrap:anywhere}
 .manual .steptitle{color:#23344b;font-weight:800;font-size:26px}
 .manual .stepnote{margin-top:5px;color:#535e70;font-size:22px;white-space:pre-line}
 .manual .stepcmd{display:inline-block;margin-top:10px;background:#ffffffce;border-radius:7px;padding:5px 13px;font-size:23px;font-weight:700}
 `), data.groups.map((group) => /* @__PURE__ */ React.createElement(Section, {
		key: group.title,
		title: group.title,
		extra: group.extra
	}, /* @__PURE__ */ React.createElement("div", {
		className: "paper",
		style: {
			background: rail ? "#efefef" : data.game === "gs" ? "#f4eee4" : "#eef4fa",
			color: accent
		}
	}, group.rows.map(([label, desc, command], i) => /* @__PURE__ */ React.createElement("div", {
		className: "step",
		key: i
	}, /* @__PURE__ */ React.createElement("b", { className: "stepnum" }, String(i + 1).padStart(2, "0")), /* @__PURE__ */ React.createElement("div", { className: "stepbody" }, /* @__PURE__ */ React.createElement("div", { className: "steptitle" }, label), desc && /* @__PURE__ */ React.createElement("div", { className: "stepnote" }, desc), command && /* @__PURE__ */ React.createElement("div", { className: "stepcmd" }, command))))))));
}

export { GuideSheet as default, sheetText };