import { Empty, Face, Gauge, Metrics, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/PullReportCard.tsx
function PullReportCard({ data: d }) {
	const versions = d.mode === "version", all = d.mode === "all", sr = d.game === "sr";
	const accent = sr ? "#a1661e" : "#93673f";
	return /* @__PURE__ */ React.createElement(Page, {
		game: d.game,
		title: d.title,
		tag: d.tag,
		uid: d.uid,
		kind: "pulls",
		meta: d.notice,
		footer: d.foot
	}, /* @__PURE__ */ React.createElement(Metrics, { items: d.metrics }), /* @__PURE__ */ React.createElement(Section, {
		title: versions ? "版本回顾" : all ? "全部记录" : "四星获取排行",
		extra: d.label
	}, d.caption && /* @__PURE__ */ React.createElement("div", { style: {
		fontWeight: 700,
		color: accent,
		fontSize: 22,
		padding: "0 4px 14px"
	} }, d.caption), !d.items.length ? /* @__PURE__ */ React.createElement(Empty, null, "暂无匹配记录") : /* @__PURE__ */ React.createElement("div", {
		className: "paper",
		style: { padding: 14 }
	}, d.items.map((r, i) => {
		const color = all ? [
			"#5273a4",
			"#8558a3",
			"#b87828"
		][r.amount - 3] : accent;
		return /* @__PURE__ */ React.createElement("div", {
			key: i,
			style: {
				display: "flex",
				alignItems: "center",
				gap: 14,
				marginBottom: i === d.items.length - 1 ? 0 : 9,
				padding: versions ? "18px 15px" : "10px 14px",
				background: "#ffffffbd",
				borderLeft: "5px solid " + color,
				borderRadius: sr ? 1 : 9
			}
		}, !versions && /* @__PURE__ */ React.createElement(Face, {
			name: r.title,
			src: r.art[0].faceImg,
			game: d.game,
			star: r.art[0].rankType,
			square: all
		}), /* @__PURE__ */ React.createElement("div", { style: {
			flex: 1,
			minWidth: 0
		} }, /* @__PURE__ */ React.createElement("b", { style: {
			fontSize: 24,
			overflowWrap: "anywhere"
		} }, r.title), /* @__PURE__ */ React.createElement("div", { style: {
			color: "#67696d",
			fontSize: 18,
			marginTop: 4
		} }, r.desc, all ? " · " + r.art[0].itemType : ""), r.bar !== void 0 && /* @__PURE__ */ React.createElement("div", { style: { marginTop: 8 } }, /* @__PURE__ */ React.createElement(Gauge, { value: r.bar }))), versions && /* @__PURE__ */ React.createElement("div", { style: {
			display: "flex",
			gap: 5
		} }, r.art.map((x, j) => /* @__PURE__ */ React.createElement(Face, {
			key: j,
			name: x.name,
			src: x.faceImg,
			game: d.game,
			star: 5
		}))), /* @__PURE__ */ React.createElement("div", { style: {
			textAlign: "right",
			minWidth: 92
		} }, /* @__PURE__ */ React.createElement("b", { style: {
			color,
			fontSize: 27
		} }, r.amount, " ", d.unit), r.flag && /* @__PURE__ */ React.createElement("div", { style: {
			fontSize: 17,
			marginTop: 4,
			color: "#666"
		} }, r.flag)));
	}))));
}

export { PullReportCard as default };