import { Empty, Face, Metrics, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/GachaStatCard.tsx
function GachaStatCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(Page, {
		game: d.game,
		title: d.game === "sr" ? "跃迁统计" : "祈愿统计",
		tag: "抽卡分析",
		kind: "pools",
		uid: d.uid,
		meta: d.analyses.length ? d.notice : void 0
	}, /* @__PURE__ */ React.createElement(Metrics, { items: [
		["累计抽数", d.totalCount],
		["五星", d.totalFive],
		["四星", d.totalFour]
	] }), d.analyses.map((a) => /* @__PURE__ */ React.createElement(Section, {
		key: a.gachaType,
		title: a.gachaTypeName,
		extra: (a.fiveStarCount > 12 ? "展示最近 12 个五星 · " : "") + a.totalCount + " 抽"
	}, /* @__PURE__ */ React.createElement("div", { className: "paper" }, /* @__PURE__ */ React.createElement("div", { className: "pool-body" }, /* @__PURE__ */ React.createElement("div", {
		className: "donut",
		style: { background: "conic-gradient(#c69754 0 " + 100 * a.fiveStarCount / (a.totalCount || 1) + "%,#9881b3 0 " + 100 * (a.fiveStarCount + a.fourStarCount) / (a.totalCount || 1) + "%,#7c9ec2 0)" }
	}, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, a.fiveStarAvg || "—"), /* @__PURE__ */ React.createElement("small", null, "平均出金"))), /* @__PURE__ */ React.createElement("div", null, [
		"五星",
		"四星",
		"三星"
	].map((l, i) => {
		const n = [
			a.fiveStarCount,
			a.fourStarCount,
			a.threeStarCount
		][i];
		return /* @__PURE__ */ React.createElement("div", {
			className: "line",
			key: l
		}, /* @__PURE__ */ React.createElement("i", null), l, /* @__PURE__ */ React.createElement("b", null, n), /* @__PURE__ */ React.createElement("small", null, (100 * n / (a.totalCount || 1)).toFixed(1), "%"));
	}), /* @__PURE__ */ React.createElement("div", { className: "row" }, "当前已垫", /* @__PURE__ */ React.createElement("b", null, a.pityLabel, " 抽")))), /* @__PURE__ */ React.createElement("div", { className: "pull-icons" }, a.fiveStarList.slice(0, 12).map((x, i) => /* @__PURE__ */ React.createElement("div", { key: i }, /* @__PURE__ */ React.createElement(Face, {
		game: d.game,
		name: x.name,
		src: x.faceImg,
		star: 5,
		mark: x.partial ? "≥" + x.count : x.count
	}), /* @__PURE__ */ React.createElement("small", null, x.name))))))), !d.analyses.length && /* @__PURE__ */ React.createElement(Empty, null, d.notice ?? "暂无抽卡统计"));
}

export { GachaStatCard as default };