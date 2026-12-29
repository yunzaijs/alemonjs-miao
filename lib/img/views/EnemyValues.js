import { Metrics, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/EnemyValues.tsx
function EnemyValues({ data: d }) {
	return /* @__PURE__ */ React.createElement(Page, {
		kind: "enemy-values",
		tag: "原魔档案 · 属性估算",
		title: d.title,
		meta: "Lv." + d.level,
		footer: "Atlas 基础数据 · 按未舍入曲线计算 · 副本倍率以游戏实际为准"
	}, /* @__PURE__ */ React.createElement(Section, {
		title: "等级属性",
		extra: "等级 " + d.level
	}, /* @__PURE__ */ React.createElement(Metrics, { items: [["生命值", d.hp.text], ["攻击力", d.atk.text]] })), /* @__PURE__ */ React.createElement(Section, {
		title: "计算明细",
		extra: "等级曲线 × 个体倍率 × 环境倍率"
	}, ["生命值", "攻击力"].map((name, i) => /* @__PURE__ */ React.createElement("div", {
		key: name,
		style: {
			display: "flex",
			justifyContent: "space-between",
			padding: 16,
			fontSize: 23
		}
	}, /* @__PURE__ */ React.createElement("b", null, name), i ? d.atk.formula : d.hp.formula)), d.buffs.map((b, i) => /* @__PURE__ */ React.createElement("div", {
		key: i,
		style: {
			padding: 12,
			fontSize: 20
		}
	}, b.label, " · 生命 ×", b.hp, " · 攻击 ×", b.atk))));
}

export { EnemyValues as default };