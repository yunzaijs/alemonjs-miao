import { scoreCharacterArtifacts } from "../../model/miao/artisMark.js";
import { Face, Gear, Metrics, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/ProfileDetailCard.tsx
function ProfileDetailCard({ data: { avatar: a, game, uid, snapshot, scene, source } }) {
	const sr = game === "sr", score = scoreCharacterArtifacts(a);
	return /* @__PURE__ */ React.createElement(Page, {
		scene,
		title: a.name,
		uid,
		game,
		kind: "detail",
		footer: source ?? (score.artifacts.length ? "加权词条按角色权重计算 · 总评按已装备部位的平均值计算" : void 0),
		tag: snapshot ?? "角色面板",
		hero: /* @__PURE__ */ React.createElement(Face, {
			name: a.name,
			src: a.icon,
			game,
			star: a.rarity
		}),
		meta: [
			a.element,
			"Lv." + a.level,
			a.cons + (sr ? "魂" : "命"),
			!sr && a.fetter ? "好感 " + a.fetter : ""
		].filter(Boolean).join(" · ")
	}, a.talent && /* @__PURE__ */ React.createElement(Metrics, { items: [
		[sr ? "普攻" : "普通攻击", a.talent.a],
		[sr ? "战技" : "元素战技", a.talent.e],
		[sr ? "终结技" : "元素爆发", a.talent.q]
	] }), a.stats?.length ? /* @__PURE__ */ React.createElement(Section, { title: "基础属性" }, /* @__PURE__ */ React.createElement("div", { className: "paper stats" }, a.stats.map((s) => /* @__PURE__ */ React.createElement("div", {
		className: "row",
		key: s.key
	}, /* @__PURE__ */ React.createElement("span", null, s.name), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, s.value), s.base && /* @__PURE__ */ React.createElement("small", null, s.base, " ", s.plus && " + " + s.plus)))))) : null, (!!a.weapon || !!a.artifacts?.length) && /* @__PURE__ */ React.createElement(Section, {
		title: sr ? "光锥与遗器" : "武器与圣遗物",
		extra: a.artifacts?.length ? "加权合计 " + score.totalMark.toFixed(1) + " · 均值 " + score.avgMark.toFixed(1) + " · " + score.grade.grade : ""
	}, /* @__PURE__ */ React.createElement("div", { className: "paper" }, /* @__PURE__ */ React.createElement(Gear, {
		avatar: a,
		game
	}))), /* @__PURE__ */ React.createElement("div", { className: "relics" }, a.artifacts?.map((r, index) => {
		const sub = score.artifacts[index];
		return /* @__PURE__ */ React.createElement("div", {
			key: r.pos,
			className: "paper"
		}, /* @__PURE__ */ React.createElement("div", { className: "pair" }, /* @__PURE__ */ React.createElement(Face, {
			square: true,
			name: r.name || r.setName,
			game: "item",
			src: r.icon,
			star: r.rarity,
			mark: "+" + r.level
		}), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, r.name || r.setName), /* @__PURE__ */ React.createElement("b", null, r.mainName, " ", r.mainValue))), r.subStats.map((s, i) => /* @__PURE__ */ React.createElement("div", {
			className: "row",
			key: i
		}, s.name, /* @__PURE__ */ React.createElement("strong", null, s.value))), /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("small", null, r.setName), /* @__PURE__ */ React.createElement("em", null, sub.mark.toFixed(1), " · ", sub.grade.grade)));
	})));
}

export { ProfileDetailCard as default };