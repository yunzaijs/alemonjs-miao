import { Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/SimulatorCard.tsx
function SimulatorCard({ data }) {
	const { art: a, slot, cv, weighted, history, initial } = data;
	const line = {
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
		gap: 10
	};
	return /* @__PURE__ */ React.createElement(Page, {
		game: "gs",
		kind: "simulator",
		title: "圣遗物模拟",
		tag: "喵喵工坊",
		meta: [
			data.domain,
			a.setName,
			slot
		].filter(Boolean).join(" · ")
	}, /* @__PURE__ */ React.createElement(Section, {
		title: a.name,
		extra: a.level === 20 ? "强化完成" : "初始 " + initial + " 词条"
	}, /* @__PURE__ */ React.createElement("div", { style: {
		background: "#f7f2e9",
		border: "5px double #ddcdb4",
		padding: 24,
		borderRadius: 19,
		color: "#38445a"
	} }, /* @__PURE__ */ React.createElement("div", { style: {
		...line,
		justifyContent: "flex-start",
		gap: 24
	} }, /* @__PURE__ */ React.createElement("div", { style: {
		background: "linear-gradient(145deg,#805044,#eab869)",
		width: 170,
		height: 170,
		borderRadius: "14px 14px 34px 14px",
		display: "grid",
		placeItems: "center",
		position: "relative"
	} }, a.icon ? /* @__PURE__ */ React.createElement("img", {
		width: 157,
		src: a.icon
	}) : /* @__PURE__ */ React.createElement("b", { style: { color: "white" } }, slot), /* @__PURE__ */ React.createElement("b", { style: {
		position: "absolute",
		left: 8,
		bottom: 7,
		color: "white",
		background: "#40342dcc",
		padding: "3px 12px",
		borderRadius: 8,
		fontSize: 22
	} }, "+", a.level)), /* @__PURE__ */ React.createElement("div", { style: { flex: 1 } }, /* @__PURE__ */ React.createElement("div", { style: {
		color: "#b87e29",
		fontSize: 28,
		letterSpacing: 4
	} }, "★★★★★"), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 25 } }, a.mainName), /* @__PURE__ */ React.createElement("b", { style: { fontSize: 47 } }, a.mainValue)), /* @__PURE__ */ React.createElement("div", { style: {
		textAlign: "center",
		borderLeft: "2px solid #dbc9a8",
		paddingLeft: 20
	} }, /* @__PURE__ */ React.createElement("b", { style: {
		fontSize: 41,
		color: "#995f28"
	} }, cv.toFixed(1)), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 21 } }, "双暴分"), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 18,
		marginTop: 6
	} }, "加权词条 ", weighted.toFixed(1)))), /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: "1fr 1fr",
		gap: 12,
		marginTop: 22
	} }, a.subStats.map((x) => /* @__PURE__ */ React.createElement("div", {
		key: x.key,
		style: {
			...line,
			background: "white",
			borderRadius: 10,
			fontSize: 22,
			padding: 16
		}
	}, /* @__PURE__ */ React.createElement("span", null, x.name, " ", x.rolls > 1 && /* @__PURE__ */ React.createElement("small", { style: { color: "#946524" } }, "×", x.rolls)), /* @__PURE__ */ React.createElement("b", null, x.value))), a.subStats.length === 3 && /* @__PURE__ */ React.createElement("div", { style: {
		padding: 16,
		fontSize: 21,
		color: "#806949"
	} }, "+4 解锁第四条属性")))), /* @__PURE__ */ React.createElement(Section, {
		title: "强化记录",
		extra: history.length + " / 5"
	}, /* @__PURE__ */ React.createElement("div", { style: {
		...line,
		marginBottom: 14
	} }, [
		4,
		8,
		12,
		16,
		20
	].map((n) => /* @__PURE__ */ React.createElement("b", {
		key: n,
		style: {
			flex: 1,
			textAlign: "center",
			borderRadius: 8,
			padding: 10,
			background: a.level >= n ? "#e7d0a5" : "#f2eee8",
			color: a.level >= n ? "#604327" : "#827a70",
			fontSize: 22
		}
	}, "+", n))), history.map((x) => /* @__PURE__ */ React.createElement("div", {
		key: x.level,
		style: {
			...line,
			padding: "10px 16px",
			borderBottom: "1px solid #ede5d6",
			fontSize: 22
		}
	}, /* @__PURE__ */ React.createElement("b", { style: {
		color: "#946524",
		width: 66
	} }, "+", x.level), /* @__PURE__ */ React.createElement("span", { style: { flex: 1 } }, x.name), /* @__PURE__ */ React.createElement("b", null, "+", x.value))), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 20,
		color: "#796b5c",
		marginTop: 14
	} }, "双暴分 = 暴击率 × 2 + 暴击伤害 · 加权词条按通用输出权重计算", /* @__PURE__ */ React.createElement("br", null), "模拟概率 · 重刷会替换当前记录 · 不计入面板与排行")));
}

export { SimulatorCard as default };