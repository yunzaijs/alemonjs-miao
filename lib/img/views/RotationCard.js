import { Face, Gauge, Metrics, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/RotationCard.tsx
const fmt = (n) => n.toLocaleString("zh-CN");
const label = (r) => r.members.map((m) => m.name).join(" · ");
const line = {
	display: "flex",
	alignItems: "center",
	gap: 14,
	padding: "14px 4px",
	borderBottom: "1px solid #b7a77c44",
	fontSize: 21
};
function RotationCard({ data: d }) {
	const r = d.records[0];
	const before = d.records[1];
	return /* @__PURE__ */ React.createElement(Page, {
		game: d.game,
		title: d.title,
		tag: "模拟计算 · 期望值",
		kind: "rotation",
		meta: d.meta,
		uid: d.uid,
		footer: r.av ? "固定面板速度 · 每回合执行一项 · 战技点按指定条件计算 · 无拉条或额外回合" : r.command.startsWith("排轴") ? "基础冷却 · 初始满能量 · 回能由用户指定 · 动作间隔为假设值" : "按指定技能行与次数计算 · 仅计显式联动 · 未模拟冷却与能量循环"
	}, /* @__PURE__ */ React.createElement(Section, {
		title: label(r),
		extra: "目标 Lv." + r.enemy
	}, /* @__PURE__ */ React.createElement(Metrics, { items: [
		[d.list ? "本页首条总伤" : "预期总伤", fmt(r.total)],
		r.av ? ["行动值", r.av] : ["时长", r.duration ? r.duration + " 秒" : "未指定"],
		r.av ? ["每百行动值", fmt(Math.round(r.total * 100 / r.av))] : ["秒伤", r.dps === void 0 ? "—" : fmt(r.dps)]
	] }), d.list && before && /* @__PURE__ */ React.createElement("div", { style: {
		padding: 12,
		fontSize: 20
	} }, "首条较第二条 · 总伤差 ", fmt(r.total - before.total), " ", r.av && before.av ? "每百行动值差 " + fmt(Math.round(100 * r.total / r.av) - Math.round(100 * before.total / before.av)) : r.dps !== void 0 && before.dps !== void 0 ? "秒伤差 " + fmt(r.dps - before.dps) : "仅比较总伤", r.enemy !== before.enemy ? " 目标等级不同" : ""), !d.list && r.members.map((m) => /* @__PURE__ */ React.createElement("div", {
		style: line,
		key: m.name
	}, /* @__PURE__ */ React.createElement(Face, {
		game: d.game,
		name: m.name,
		src: d.faces[m.name]
	}), /* @__PURE__ */ React.createElement("div", { style: { flex: 1 } }, /* @__PURE__ */ React.createElement("b", null, m.name), /* @__PURE__ */ React.createElement(Gauge, { value: 100 * m.amount / (r.total || 1) })), /* @__PURE__ */ React.createElement("b", null, fmt(m.amount)), /* @__PURE__ */ React.createElement("span", null, (100 * m.amount / (r.total || 1)).toFixed(1), "%")))), d.list ? /* @__PURE__ */ React.createElement(Section, {
		title: "历史记录",
		extra: "最近 20 条 · 留存 30 天"
	}, d.records.map((x, i) => /* @__PURE__ */ React.createElement("div", {
		key: i,
		style: line
	}, /* @__PURE__ */ React.createElement("div", { style: {
		flex: 1,
		minWidth: 0
	} }, /* @__PURE__ */ React.createElement("b", null, label(x)), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 17,
		opacity: .78
	} }, new Date(x.created).toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" }), " · Lv.", x.enemy), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 17,
		overflowWrap: "anywhere"
	} }, x.command)), /* @__PURE__ */ React.createElement("div", { style: { textAlign: "right" } }, /* @__PURE__ */ React.createElement("b", null, fmt(x.total)), /* @__PURE__ */ React.createElement("div", null, x.av ? fmt(Math.round(100 * x.total / x.av)) + " / 百AV" : x.dps === void 0 ? "—" : fmt(x.dps) + " / 秒"))))) : /* @__PURE__ */ React.createElement(Section, {
		title: "行动过程",
		extra: "单步伤害 / 累计"
	}, r.steps.map((x, i) => /* @__PURE__ */ React.createElement("div", {
		key: i,
		style: line
	}, /* @__PURE__ */ React.createElement("b", null, x.at === void 0 ? "#" + (i + 1) : r.av ? Number(x.at.toFixed(2)) + " AV" : x.at + "s"), /* @__PURE__ */ React.createElement("div", { style: { flex: 1 } }, /* @__PURE__ */ React.createElement("b", null, x.name), " ", x.title, " ×", x.times, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 18 } }, x.condition)), /* @__PURE__ */ React.createElement("div", { style: { textAlign: "right" } }, /* @__PURE__ */ React.createElement("b", null, fmt(x.amount)), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 17 } }, "累计 ", fmt(x.total)))))));
}

export { RotationCard as default };