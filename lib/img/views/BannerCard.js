import { Face, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/BannerCard.tsx
function BannerCard({ data: d }) {
	const meta = "资料截至 " + d.through + " · " + (d.single ? "含首期" : d.page);
	return /* @__PURE__ */ React.createElement(Page, {
		title: d.title,
		kind: d.single ? "return-log" : "rerun",
		tag: "祈愿档案",
		meta,
		footer: d.source,
		compact: !d.single,
		hero: d.single && /* @__PURE__ */ React.createElement(Face, {
			name: d.single.name,
			src: d.single.faceImg,
			star: d.single.rarity
		})
	}, d.poster && d.single && /* @__PURE__ */ React.createElement(Section, {
		title: d.poster.title ?? "活动祈愿",
		extra: d.poster.version + " 版本 · 祈愿公告"
	}, /* @__PURE__ */ React.createElement("img", {
		src: d.poster.src,
		alt: "祈愿公告",
		style: {
			display: "block",
			width: "100%",
			maxHeight: 370,
			objectFit: "contain",
			borderRadius: 14
		}
	})), /* @__PURE__ */ React.createElement(Section, {
		title: d.single ? "已收录的 UP 记录" : "档案内最近一次 UP",
		extra: d.total + (d.single ? " 期" : " 项 · 按日期升序")
	}, /* @__PURE__ */ React.createElement("div", { className: d.single ? "paper history" : "paper" }, d.single ? d.single.records.map((r) => /* @__PURE__ */ React.createElement("div", {
		key: r.start,
		className: "line"
	}, /* @__PURE__ */ React.createElement("em", null, r.version), /* @__PURE__ */ React.createElement("b", null, "角色活动祈愿"), /* @__PURE__ */ React.createElement("span", null, r.start))) : d.list.map((c) => /* @__PURE__ */ React.createElement("div", {
		key: c.name,
		className: "line"
	}, /* @__PURE__ */ React.createElement(Face, {
		name: c.name,
		src: c.faceImg,
		star: c.rarity
	}), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, c.name), /* @__PURE__ */ React.createElement("small", null, "收录 ", c.records.length, " 期")), /* @__PURE__ */ React.createElement("em", null, c.records[0].version), /* @__PURE__ */ React.createElement("b", null, c.records[0].start))))));
}

export { BannerCard as default };