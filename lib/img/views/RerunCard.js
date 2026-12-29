import { Face, Metrics, Page, Section } from "./CardKit.js";
import { gapLabel, localDate, spanLabel, waitLabel } from "../../model/miao/rerun.js";
import React from "react";

// src/img/views/RerunCard.tsx
function RerunCard({ data: d, faces }) {
	const sr = d.game === "sr";
	const accent = sr ? "#9b6211" : "#906641";
	const one = d.single;
	const face = (i) => /* @__PURE__ */ React.createElement(Face, {
		game: d.game,
		name: d.entries[i].name,
		star: d.star,
		src: faces[i],
		square: sr || d.equipment
	});
	const panel = {
		background: sr ? "#f2f3f5" : "#f8f3eb",
		border: sr ? "2px dashed #c4c9d0" : "4px double #dfcfb6",
		borderRadius: sr ? 4 : 16,
		padding: "6px 20px",
		color: "#364152"
	};
	const row = {
		display: "flex",
		gap: 14,
		alignItems: "center",
		padding: "16px 0",
		fontSize: 21
	};
	return /* @__PURE__ */ React.createElement(Page, {
		game: d.game,
		kind: "trivia",
		title: d.title,
		tag: sr ? "跃迁档案" : "祈愿档案",
		meta: "档案截至 " + d.through + " · 计算日 " + d.asOf + (d.scope ? " · " + d.scope : ""),
		hero: one ? face(0) : void 0,
		footer: "普通活动池 · 不含集录 · 连续开放合并为一次，首次收录不计复刻"
	}, one ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Metrics, { items: [
		[d.kind, d.star + " 星"],
		["复刻次数", one.count],
		["距最近结束", waitLabel(one.wait)]
	] }), /* @__PURE__ */ React.createElement(Section, {
		title: "历次开放",
		extra: d.label
	}, /* @__PURE__ */ React.createElement("div", { style: panel }, d.spans.map((s, i) => /* @__PURE__ */ React.createElement("div", {
		key: s.from,
		style: {
			...row,
			borderTop: i ? "1px solid #d8d5cf" : ""
		}
	}, /* @__PURE__ */ React.createElement("b", { style: {
		width: 168,
		color: accent,
		fontSize: 19
	} }, spanLabel(s)), /* @__PURE__ */ React.createElement("div", { style: { flex: 1 } }, localDate(s.from), " 至 ", localDate(s.to)), /* @__PURE__ */ React.createElement("b", { style: { fontSize: 20 } }, gapLabel(s))))), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 19,
		marginTop: 14
	} }, "间隔从上次结束算到本次开始，按满 24 小时计一天。"))) : /* @__PURE__ */ React.createElement(Section, {
		title: (d.stats ? "按复刻次数" : "按距结束天数") + " · " + d.total + " 项",
		extra: d.label
	}, /* @__PURE__ */ React.createElement("div", { style: panel }, d.entries.map((x, i) => /* @__PURE__ */ React.createElement("div", {
		key: x.name,
		style: {
			...row,
			borderTop: i ? "1px solid #d8d5cf" : ""
		}
	}, /* @__PURE__ */ React.createElement("b", { style: {
		width: 35,
		color: accent,
		textAlign: "center"
	} }, d.offset + i + 1), face(i), /* @__PURE__ */ React.createElement("div", { style: { flex: 1 } }, /* @__PURE__ */ React.createElement("strong", { style: {
		fontSize: 24,
		overflowWrap: "anywhere"
	} }, x.name), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 18,
		marginTop: 5
	} }, x.latest.last, " · ", localDate(x.latest.to), " 结束")), /* @__PURE__ */ React.createElement("div", { style: {
		textAlign: "right",
		minWidth: 130
	} }, /* @__PURE__ */ React.createElement("b", { style: {
		fontSize: 26,
		color: accent
	} }, d.stats ? x.count + " 次" : waitLabel(x.wait)), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 18,
		marginTop: 4
	} }, d.stats ? x.wait === null ? "档案开放期" : "已过 " + waitLabel(x.wait) : "复刻 " + x.count + " 次")))), !d.entries.length && /* @__PURE__ */ React.createElement("div", { style: { padding: 25 } }, "没有匹配的已开记录"))));
}

export { RerunCard as default };