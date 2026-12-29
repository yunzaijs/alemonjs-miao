import { scoreCharacterArtifacts } from "../../model/miao/artisMark.js";
import { Empty, Face, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/ArtifactListCard.tsx
function ArtifactListCard({ data }) {
	const { avatars, game, uid } = data;
	const scored = avatars.filter((av) => av.artifacts && av.artifacts.length > 0).map((av) => ({
		av,
		score: scoreCharacterArtifacts(av)
	})).sort((a, b) => b.score.totalMark - a.score.totalMark);
	const sr = game === "sr", slots = sr ? [
		"头部",
		"手部",
		"躯干",
		"脚部",
		"位面球",
		"连结绳"
	] : [
		"生之花",
		"死之羽",
		"时之沙",
		"空之杯",
		"理之冠"
	];
	return /* @__PURE__ */ React.createElement(Page, {
		game,
		tag: data.snapshot ?? "装备评分",
		title: sr ? "遗器总览" : "圣遗物总览",
		uid,
		kind: "artifacts",
		footer: data.source ?? "加权词条按部位求和 · 总评按已装备部位的平均词条数计算",
		compact: true
	}, /* @__PURE__ */ React.createElement(Section, {
		title: "部位评分",
		extra: "按总分排序 · " + scored.length + " 位"
	}, /* @__PURE__ */ React.createElement("div", {
		className: "paper matrix",
		style: { gridTemplateColumns: "145px repeat(" + slots.length + ", 1fr) 78px" }
	}, /* @__PURE__ */ React.createElement("strong", null, "角色"), slots.map((s) => /* @__PURE__ */ React.createElement("strong", { key: s }, s)), /* @__PURE__ */ React.createElement("strong", null, "合计"), scored.map(({ av, score }) => /* @__PURE__ */ React.createElement(React.Fragment, { key: av.id }, /* @__PURE__ */ React.createElement("div", { className: "pair" }, /* @__PURE__ */ React.createElement(Face, {
		name: av.name,
		src: av.icon,
		game
	}), /* @__PURE__ */ React.createElement("div", null, av.name, /* @__PURE__ */ React.createElement("small", null, "Lv.", av.level))), slots.map((s, i) => {
		const art = av.artifacts?.find((a) => Number(a.pos) === i + 1);
		const mark = score.artifacts.find((a) => Number(a.pos) === i + 1);
		return /* @__PURE__ */ React.createElement("div", { key: s }, art ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Face, {
			game: "item",
			src: art.icon,
			name: s,
			star: art.rarity
		}), /* @__PURE__ */ React.createElement("small", null, mark?.mark.toFixed(1), " ", mark?.grade.grade)) : "—");
	}), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, score.totalMark.toFixed(1)), /* @__PURE__ */ React.createElement("small", null, score.grade.grade))))), !scored.length && /* @__PURE__ */ React.createElement(Empty, null, "暂无装备记录")));
}

export { ArtifactListCard as default };