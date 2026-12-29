import { artwork } from "../../model/miao/materials.js";
import { PullDistribution } from "./PullDistribution.js";
import { Empty, Face, Gauge, Metrics, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/GachaDetailCard.tsx
function GachaDetailCard({ data: { game, uid, notice, page = 1, pages = 1, distribution, analysis: a } }) {
	const latest = a.fiveStarList[0];
	const gear = latest?.itemType === "武器" || latest?.itemType === "光锥";
	const hero = latest && (game === "gs" || game === "sr") ? artwork(game, gear ? "weaponArt" : game === "gs" ? "gacha" : "art", latest.name) : void 0;
	const max = [
		302,
		12,
		22
	].includes(a.gachaType) ? 80 : 90;
	return /* @__PURE__ */ React.createElement(Page, {
		game,
		title: a.gachaTypeName,
		tag: game === "sr" ? "跃迁记录" : "祈愿记录",
		kind: "pulls",
		uid,
		meta: notice
	}, hero && /* @__PURE__ */ React.createElement("div", {
		className: "paper",
		style: {
			display: "flex",
			alignItems: "center",
			justifyContent: "center",
			gap: 24,
			padding: 12
		}
	}, /* @__PURE__ */ React.createElement("img", {
		src: hero,
		style: {
			width: 300,
			height: 175,
			objectFit: "contain"
		}
	}), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("small", null, "本页最新五星"), /* @__PURE__ */ React.createElement("h3", null, latest.name))), /* @__PURE__ */ React.createElement(Metrics, { items: [
		["总抽数", a.totalCount],
		["五星", a.fiveStarCount],
		["四星", a.fourStarCount],
		["已垫", a.pityLabel],
		["平均出金", a.fiveStarAvg || "—"]
	] }), distribution && /* @__PURE__ */ React.createElement(PullDistribution, {
		game,
		analysis: a
	}), /* @__PURE__ */ React.createElement(Section, {
		title: "五星记录",
		extra: pages > 1 ? "第 " + page + " / " + pages + " 页" : "按时间倒序"
	}, a.fiveStarList.length ? /* @__PURE__ */ React.createElement("div", { className: "paper track" }, a.fiveStarList.map((x, i) => /* @__PURE__ */ React.createElement("div", {
		className: "line",
		key: i
	}, /* @__PURE__ */ React.createElement("time", null, x.time.slice(0, 10)), /* @__PURE__ */ React.createElement(Face, {
		name: x.name,
		src: x.faceImg,
		game,
		star: 5
	}), /* @__PURE__ */ React.createElement("strong", null, x.name), /* @__PURE__ */ React.createElement(Gauge, {
		value: x.count,
		max
	}), /* @__PURE__ */ React.createElement("b", null, x.partial ? "≥" : "", x.count, " 抽")))) : /* @__PURE__ */ React.createElement(Empty, null, "暂无五星记录")));
}

export { GachaDetailCard as default };