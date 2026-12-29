import { Face, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/GrowthCard.tsx
const num = (n) => n.toLocaleString("en-US");
function GrowthCard({ data: d, inventory, face, example, mode, origin }) {
	const sr = d.game === "sr";
	return /* @__PURE__ */ React.createElement(Page, {
		game: d.game,
		title: d.name,
		kind: "growth",
		tag: origin?.personal ? "展示柜差额" : example ? "养成计算示例" : "养成计算",
		meta: mode === "talent" ? origin?.personal ? "天赋差额 · 当前等级 " + d.from[0] : "仅计算天赋 · 假设已完成角色突破" : "角色等级  " + d.from[0] + (d.promoted[0] ? "+" : "") + " → " + d.to[0] + (d.promoted[1] ? "+" : ""),
		hero: /* @__PURE__ */ React.createElement(Face, {
			game: d.game,
			name: d.name,
			src: face
		}),
		footer: "按整级计算 · 突破临界等级按技能所需最低阶段计"
	}, /* @__PURE__ */ React.createElement("style", null, ".growth .paper{padding:20px 24px}.growth .steps{display:flex;text-align:center;justify-content:space-around}.growth .steps>div{flex:1;border-left:1px solid #8883}.growth .steps>div:first-child{border:0}.growth .steps strong{display:block;font-size:26px;margin-top:6px}.growth .cost{display:flex;align-items:center;gap:12px;padding:8px 4px;border-bottom:1px solid #8882;font-size:22px}.growth .cost b{margin-left:auto;font-size:26px}.growth .cost img{width:46px;height:46px;object-fit:contain}.growth .note{font-size:19px;margin-top:12px;opacity:.8}.growth .cost:last-child{border:none}"), /* @__PURE__ */ React.createElement(Section, { title: "培养目标" }, /* @__PURE__ */ React.createElement("div", { className: "paper" }, /* @__PURE__ */ React.createElement("div", {
		className: "steps",
		style: d.labels.length > 6 ? {
			display: "grid",
			gridTemplateColumns: "repeat(4,1fr)",
			rowGap: 14
		} : void 0
	}, d.labels.map((l, i) => mode && (i === 1 || i === 0 && mode === "talent") ? null : /* @__PURE__ */ React.createElement("div", { key: l }, l, /* @__PURE__ */ React.createElement("strong", null, d.from[i], i === 0 && d.promoted[0] ? "+" : "", " → ", d.to[i], i === 0 && d.promoted[1] ? "+" : "")))), d.stageRange && /* @__PURE__ */ React.createElement("div", { className: "note" }, "未指定技能等级，按起点与目标晋阶阶段的技能上限计算。"), inventory?.status === "unavailable" && /* @__PURE__ */ React.createElement("div", { className: "note" }, "背包数据暂不可用，以下为总需求。"), origin && /* @__PURE__ */ React.createElement("div", { className: "note" }, origin.notice), example && /* @__PURE__ */ React.createElement("div", { className: "note" }, example, /* @__PURE__ */ React.createElement("br", null), "按上方顺序填写目标等级，或输入「当前等级 到 目标等级」。"))), inventory?.status === "ok" && /* @__PURE__ */ React.createElement(Section, {
		title: "扣除背包后还需",
		extra: "米游社 · 角色与天赋"
	}, /* @__PURE__ */ React.createElement("div", { className: "paper" }, inventory.rows.length ? inventory.rows.map((row, i) => {
		const icon = d.rows.find((r) => r.name === row.name)?.icon;
		return /* @__PURE__ */ React.createElement("div", {
			key: i,
			className: "cost"
		}, icon && /* @__PURE__ */ React.createElement("img", { src: icon }), row.name, /* @__PURE__ */ React.createElement("b", null, num(row.count)));
	}) : /* @__PURE__ */ React.createElement("div", { className: "note" }, "材料已备齐"))), /* @__PURE__ */ React.createElement(Section, {
		title: inventory?.status === "ok" ? mode === "talent" ? "天赋总需求" : "突破与天赋总需求" : d.promotionOnly ? "角色晋阶" : sr ? "晋阶与行迹" : mode === "talent" ? "天赋升级" : "突破与天赋",
		extra: sr ? d.traceScope : "系列数量按低阶到高阶排列"
	}, /* @__PURE__ */ React.createElement("div", { className: "paper" }, mode !== "talent" && (!sr || d.exp > 0) && /* @__PURE__ */ React.createElement("div", { className: "cost" }, "角色经验", /* @__PURE__ */ React.createElement("b", null, num(d.exp))), /* @__PURE__ */ React.createElement("div", { className: "cost" }, d.promotionOnly ? "晋阶信用点" : sr ? "晋阶与行迹信用点" : mode === "talent" ? "天赋升级摩拉" : "升级、突破与天赋摩拉", /* @__PURE__ */ React.createElement("b", null, num(sr ? d.money : d.totalMora))), !sr && d.exp > 0 && /* @__PURE__ */ React.createElement("div", { className: "cost" }, "大英雄的经验", /* @__PURE__ */ React.createElement("b", null, "约 ", num(d.books), " 本")), d.rows.map((x) => /* @__PURE__ */ React.createElement("div", {
		key: x.name,
		className: "cost"
	}, x.icon && /* @__PURE__ */ React.createElement("img", { src: x.icon }), " ", x.name, x.series ? "系列" : "", /* @__PURE__ */ React.createElement("b", null, x.counts.join(" / ")))), /* @__PURE__ */ React.createElement("div", { className: "note" }, inventory?.status === "ok" ? "本栏为升级总需求，实际缺口见上方「扣除背包后还需」。" : mode === "talent" && !origin?.personal ? "按三项天赋从 1 级起算，未扣除背包库存。" : sr ? d.promotionOnly ? "仅计晋阶费用，不含经验消耗的货币和行迹。" : "未计额外能力、属性节点、经验消耗的货币及背包库存。" : "按整级差额估算，未扣除背包库存。"))), !mode && (!sr || d.gear.some(Boolean)) && /* @__PURE__ */ React.createElement(Section, {
		title: d.labels[1] + "经验",
		extra: "按星级任选一列"
	}, /* @__PURE__ */ React.createElement("div", { className: "paper steps" }, d.gear.map((v, i) => /* @__PURE__ */ React.createElement("div", { key: i }, i + 3, " 星", /* @__PURE__ */ React.createElement("strong", null, num(v)))))));
}

export { GrowthCard as default };