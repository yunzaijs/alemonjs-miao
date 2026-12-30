import { Face, Metrics, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/BackupCard.tsx
function BackupCard({ data: d }) {
	const a = d.rows[0];
	const g = d.op === "备份配装" ? a?.gear : void 0;
	if (g) return /* @__PURE__ */ React.createElement(Page, {
		game: d.game,
		uid: d.uid,
		title: a.name + " · 备份配装",
		kind: "profiles",
		tag: d.page + " / " + d.pages,
		meta: d.at,
		footer: "私人备份 · 恢复仅切换本地版本，不改变游戏数据"
	}, /* @__PURE__ */ React.createElement(Section, {
		title: g.weapon?.name ?? "未装备",
		extra: g.weapon ? "Lv." + g.weapon.level + " · " + g.weapon.affix + "阶" : ""
	}, /* @__PURE__ */ React.createElement("div", {
		className: "paper",
		style: {
			padding: 20,
			fontSize: 22,
			lineHeight: 1.8
		}
	}, /* @__PURE__ */ React.createElement("b", null, "Lv.", a.stats.等级, " · ", d.game === "gs" ? "命座" : "星魂", " ", a.stats.命座 ?? a.stats.星魂, " · 技能 ", a.stats.技能), /* @__PURE__ */ React.createElement("div", null, (g.stats?.length ? g.stats.map((x) => x.name + " " + x.value) : [
		"攻击力 " + a.stats.攻击力,
		"暴击率 " + a.stats.暴击率,
		"暴击伤害 " + a.stats.暴击伤害
	]).join(" · ")), /* @__PURE__ */ React.createElement("div", null, g.weapon?.stats?.map((x) => x.name + " " + x.value).join(" · ")))), /* @__PURE__ */ React.createElement(Section, {
		title: d.game === "gs" ? "圣遗物" : "遗器与位面饰品",
		extra: g.artifacts.length + " 件"
	}, g.artifacts.map((x) => /* @__PURE__ */ React.createElement("div", {
		className: "paper",
		key: x.pos,
		style: {
			padding: 18,
			marginBottom: 10,
			fontSize: 21,
			lineHeight: 1.7
		}
	}, /* @__PURE__ */ React.createElement("b", null, x.pos, " · ", x.name || x.setName, " +", x.level, " · ", x.mainName, " ", x.mainValue), /* @__PURE__ */ React.createElement("div", null, x.subStats.map((y) => y.name + " " + y.value).join(" · ")))), !g.artifacts.length && /* @__PURE__ */ React.createElement("div", null, "本版无装备记录")));
	const rail = d.game === "sr";
	return /* @__PURE__ */ React.createElement(Page, {
		game: d.game,
		uid: d.uid,
		title: d.op,
		kind: "profiles",
		tag: "私人展示柜",
		meta: d.at,
		footer: "备份保留 30 天 · 恢复只切换本地版本，不改变游戏数据"
	}, /* @__PURE__ */ React.createElement(Metrics, { items: [
		["展示角色", d.total],
		["变化角色", d.base ? d.changed : "—"],
		["页码", d.page + " / " + d.pages]
	] }), /* @__PURE__ */ React.createElement(Section, {
		title: d.base ? "角色变化" : "面板摘要",
		extra: d.base ? "对比 " + d.base : "首次保存"
	}, d.rows.map((a) => /* @__PURE__ */ React.createElement("div", {
		key: a.id,
		className: "paper",
		style: {
			padding: 18,
			display: "flex",
			gap: 18,
			alignItems: "flex-start",
			marginBottom: 12
		}
	}, /* @__PURE__ */ React.createElement(Face, {
		src: "faceImg" in a ? String(a.faceImg ?? "") : void 0,
		name: a.name,
		game: d.game,
		star: a.rarity
	}), /* @__PURE__ */ React.createElement("div", { style: {
		flex: 1,
		minWidth: 0
	} }, /* @__PURE__ */ React.createElement("div", { style: {
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between"
	} }, /* @__PURE__ */ React.createElement("h3", null, a.name, " ", /* @__PURE__ */ React.createElement("em", null, "Lv.", a.stats.等级)), /* @__PURE__ */ React.createElement("b", { style: {
		color: rail ? "#a16917" : "#895e39",
		fontSize: 20
	} }, a.status)), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 20,
		lineHeight: 1.65,
		color: "#4e596a",
		overflowWrap: "anywhere"
	} }, a.changes.length ? a.changes.map(([key, old, value]) => /* @__PURE__ */ React.createElement("div", {
		key,
		style: {
			display: "grid",
			gridTemplateColumns: "1fr 1fr 22px 1fr",
			gap: 8,
			padding: "9px 12px",
			alignItems: "center",
			borderBottom: "1px solid #a493792e",
			background: rail ? "#f2f2f2" : "#f8f3eb"
		}
	}, /* @__PURE__ */ React.createElement("b", null, key), /* @__PURE__ */ React.createElement("span", { style: {
		textAlign: "right",
		color: "#6c7380"
	} }, old), /* @__PURE__ */ React.createElement("span", null, "→"), /* @__PURE__ */ React.createElement("strong", { style: {
		textAlign: "right",
		color: rail ? "#945c08" : "#855732"
	} }, value))) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", null, "攻击 ", a.stats.攻击力, " · 双暴 ", a.stats.暴击率, " / ", a.stats.暴击伤害), /* @__PURE__ */ React.createElement("div", null, rail ? a.stats.光锥 : a.stats.武器, " · 技能 ", a.stats.技能))))))));
}

export { BackupCard as default };