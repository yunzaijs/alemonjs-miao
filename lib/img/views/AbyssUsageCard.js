import { Empty, Face, Page } from "./CardKit.js";
import React from "react";

// src/img/views/AbyssUsageCard.tsx
const RANK_LABELS = {
	s1: "S+",
	s: "S",
	a: "A",
	b: "B",
	c: "C",
	f: "F"
};
const RANK_ORDER = [
	"s1",
	"s",
	"a",
	"b",
	"c",
	"f",
	"other"
];
function AbyssUsageCard({ data }) {
	const groups = /* @__PURE__ */ new Map();
	for (const rank of RANK_ORDER) groups.set(rank, []);
	for (const item of data.list) {
		const arr = groups.get(item.rankClass);
		if (arr) arr.push(item);
		else groups.get("other")?.push(item);
	}
	for (const arr of groups.values()) arr.sort((a, b) => b.useRate - a.useRate);
	return /* @__PURE__ */ React.createElement(Page, {
		title: data.title || "角色使用率",
		tag: "社区样本",
		kind: "usage",
		meta: [data.version, data.caption].filter(Boolean).join(" · "),
		footer: data.update,
		compact: true
	}, RANK_ORDER.map((rank) => {
		const group = groups.get(rank) ?? [];
		return group.length ? /* @__PURE__ */ React.createElement("div", {
			className: "paper tier",
			key: rank,
			"data-tier": rank
		}, rank !== "other" && /* @__PURE__ */ React.createElement("strong", null, RANK_LABELS[rank]), /* @__PURE__ */ React.createElement("div", null, group.map((c) => /* @__PURE__ */ React.createElement("div", { key: c.name }, /* @__PURE__ */ React.createElement(Face, {
			name: c.name,
			star: c.rarity,
			src: c.faceImg,
			square: true
		}), /* @__PURE__ */ React.createElement("small", null, c.name), /* @__PURE__ */ React.createElement("b", null, c.useRate > 0 && c.useRate < .05 ? "<0.1" : c.useRate.toFixed(1), "%"))))) : null;
	}), !data.list.length && /* @__PURE__ */ React.createElement(Empty, null, "暂无使用数据"));
}

export { AbyssUsageCard as default };