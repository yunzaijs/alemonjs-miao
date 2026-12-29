import { Empty, Face, Gauge, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/AbyssStatCard.tsx
function AbyssStatCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(Page, {
		title: d.title,
		tag: "社区样本",
		kind: "ownership",
		meta: [d.version, d.caption].filter(Boolean).join(" · "),
		footer: d.update,
		compact: true
	}, /* @__PURE__ */ React.createElement(Section, {
		title: d.average ? "登场角色平均命座" : (d.subject ?? "深渊") + "样本持有率",
		extra: "命座仅统计登场角色"
	}, /* @__PURE__ */ React.createElement("div", { className: "ownership-grid" }, d.list.map((c) => {
		const rate = c.holdRate === void 0 ? "持有率未知" : c.holdRate.toFixed(1) + "%";
		const cons = c.avgCons === void 0 ? "暂无登场命座" : c.avgCons.toFixed(1) + " 命";
		return /* @__PURE__ */ React.createElement("div", {
			className: "paper",
			key: c.name
		}, /* @__PURE__ */ React.createElement(Face, {
			name: c.name,
			star: c.rarity,
			src: c.faceImg
		}), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("strong", null, c.name), /* @__PURE__ */ React.createElement("b", null, d.average ? cons : rate)), /* @__PURE__ */ React.createElement(Gauge, {
			value: (d.average ? c.avgCons : c.holdRate) ?? 0,
			max: d.average ? 6 : 100
		}), /* @__PURE__ */ React.createElement("small", null, d.average ? "持有率 " + (c.holdRate === void 0 ? "—" : rate) : c.avgCons === void 0 ? cons : "平均 " + cons)));
	}))), !d.list.length && /* @__PURE__ */ React.createElement(Empty, null, "暂无统计数据"));
}

export { AbyssStatCard as default };