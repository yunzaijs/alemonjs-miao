import { Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/FilterHelpCard.tsx
function filterExamples(rail) {
	return rail ? [
		{
			label: "量子巡猎",
			command: "/星铁角色筛选 量子 巡猎",
			desc: "属性与命途同时满足"
		},
		{
			label: "属性排序",
			command: "/星铁角色筛选 雷 量子 五星",
			desc: "先显示雷属性，再显示量子属性"
		},
		{
			label: "追加角色",
			command: "/星铁角色筛选 巡猎 +景元",
			desc: "在巡猎角色之外单独加入景元"
		},
		{
			label: "角色顺序",
			command: "/星铁角色筛选 希儿 景元",
			desc: "按角色名的输入顺序排列"
		}
	] : [
		{
			label: "元素排序",
			command: "/原神角色筛选 水 火 五星",
			desc: "先显示水元素，再显示火元素，均为五星"
		},
		{
			label: "追加角色",
			command: "/原神角色筛选 璃月 火 +枫原万叶",
			desc: "在璃月火元素角色之外单独加入枫原万叶"
		},
		{
			label: "主词条",
			command: "/原神角色筛选 充能沙 雷伤杯",
			desc: "按沙、杯、冠各部位的最高权重筛选，保留并列"
		},
		{
			label: "体系与功能",
			command: "/原神角色筛选 夜魂 治疗",
			desc: "按天赋与被动描述推断，实际效果以游戏为准"
		},
		{
			label: "指定次序",
			command: "/原神角色筛选 胡桃 行秋 夜兰",
			desc: "按输入顺序显示，支持已设置的角色别名"
		}
	];
}
function FilterHelpCard({ rail, examples }) {
	return /* @__PURE__ */ React.createElement(Page, {
		game: rail ? "sr" : "gs",
		title: "角色筛选",
		tag: "图鉴指南",
		meta: "公开资料 · 无需登录",
		kind: "filter-help",
		footer: "末尾添加「第2页」查看后续结果"
	}, /* @__PURE__ */ React.createElement(Section, {
		title: "组合条件",
		extra: "条件之间用空格分隔"
	}, /* @__PURE__ */ React.createElement("div", { style: {
		background: rail ? "#31333a" : "#384862",
		color: "#fff",
		borderRadius: rail ? 4 : 15,
		padding: 22,
		fontSize: 21,
		lineHeight: 1.8
	} }, "同类条件满足任意一项，跨类别条件同时满足。", /* @__PURE__ */ React.createElement("br", null), "按输入先后分组，组内保留图鉴顺序。", /* @__PURE__ */ React.createElement("br", null), "用 +角色名 追加角色，重复命中只展示一次。")), /* @__PURE__ */ React.createElement(Section, {
		title: "指令示例",
		extra: rail ? "属性 · 命途 · 星级" : "地区 · 元素 · 武器 · 星级"
	}, examples.map((x) => /* @__PURE__ */ React.createElement("div", {
		key: x.command,
		style: {
			padding: 19,
			marginBottom: 13,
			background: rail ? "#efeff1" : "#f6f1e8",
			border: rail ? "2px dashed #cbcbd0" : "4px double #e0d1b8",
			borderRadius: rail ? 4 : 15
		}
	}, /* @__PURE__ */ React.createElement("b", { style: {
		fontSize: 23,
		color: "#39475b"
	} }, x.command), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 19,
		color: "#766650",
		marginTop: 8
	} }, x.desc)))));
}

export { FilterHelpCard as default, filterExamples };