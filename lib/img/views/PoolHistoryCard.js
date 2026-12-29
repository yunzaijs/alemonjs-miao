import { Face, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/PoolHistoryCard.tsx
function PoolHistoryCard({ data: d, faces = {} }) {
	const rail = d.game === "sr";
	const gold = rail ? "#966318" : "#91663d";
	const panel = {
		background: rail ? "#f4f5f7" : "#f8f3eb",
		border: rail ? "2px dashed #cbccd1" : "4px double #dfcfb6",
		borderRadius: rail ? 5 : 14,
		color: "#354053",
		padding: "16px 20px",
		marginBottom: 16
	};
	const tag = rail ? "跃迁档案" : "祈愿档案";
	return /* @__PURE__ */ React.createElement(Page, {
		game: d.game,
		kind: "trivia",
		title: d.title,
		tag,
		meta: "社区档案 · " + d.scope + " 版本 · 北京时间"
	}, d.shown.length ? /* @__PURE__ */ React.createElement(Section, {
		title: "收录 " + d.total + " 期",
		extra: d.label
	}, d.status && /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 21,
		color: gold,
		marginBottom: 16,
		fontWeight: 600
	} }, d.status), d.shown.map(({ row: r, groups }) => /* @__PURE__ */ React.createElement("div", {
		style: panel,
		key: r.from + String(r.mix)
	}, /* @__PURE__ */ React.createElement("div", { style: {
		display: "flex",
		alignItems: "center",
		gap: 12,
		marginBottom: 12
	} }, /* @__PURE__ */ React.createElement("b", { style: {
		background: rail ? "#30333b" : "#65523f",
		color: "#ffe8b7",
		fontSize: 23,
		padding: "6px 14px",
		borderRadius: rail ? 3 : 8
	} }, r.version, " ", r.half), /* @__PURE__ */ React.createElement("b", { style: {
		color: gold,
		fontSize: 20
	} }, r.mix ? "集录祈愿" : rail ? "活动跃迁" : "活动祈愿"), /* @__PURE__ */ React.createElement("span", { style: {
		marginLeft: "auto",
		fontSize: 19
	} }, r.from.slice(0, 10), " 至 ", r.to.slice(0, 10))), groups.map((g) => /* @__PURE__ */ React.createElement("div", {
		key: g.key,
		style: {
			display: "flex",
			alignItems: "flex-start",
			gap: 15,
			borderTop: "1px solid #d6cec0",
			padding: "12px 0 6px"
		}
	}, /* @__PURE__ */ React.createElement("b", { style: {
		color: g.key.endsWith("5") ? gold : "#765a98",
		fontSize: 20,
		width: 88,
		flexShrink: 0
	} }, g.label), g.key === "char5" && d.full ? /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: "repeat(4,minmax(0,1fr))",
		flex: 1,
		gap: 8
	} }, g.names.map((name) => /* @__PURE__ */ React.createElement("div", {
		key: name,
		style: {
			textAlign: "center",
			background: name === d.item ? "#ffe4a3" : "#ffffff99",
			borderRadius: 8,
			padding: 8
		}
	}, /* @__PURE__ */ React.createElement(Face, {
		game: d.game,
		name,
		src: faces[name],
		square: rail
	}), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 20,
		fontWeight: 700,
		marginTop: 5,
		overflowWrap: "anywhere"
	} }, name)))) : /* @__PURE__ */ React.createElement("div", { style: {
		flex: 1,
		fontSize: 21,
		lineHeight: 1.55,
		overflowWrap: "anywhere"
	} }, g.names.map((n, i) => /* @__PURE__ */ React.createElement(React.Fragment, { key: n }, i > 0 ? "、" : "", /* @__PURE__ */ React.createElement("span", { style: {
		background: n === d.item ? "#ffe0a0" : void 0,
		fontWeight: n === d.item ? 800 : 500
	} }, n))))))))) : /* @__PURE__ */ React.createElement(Section, {
		title: d.help ? "选择查询方式" : "没有匹配的卡池",
		extra: "本地档案"
	}, !d.help && /* @__PURE__ */ React.createElement("div", { style: {
		...panel,
		fontSize: 23
	} }, d.hint), d.intro.map((cmd, i) => /* @__PURE__ */ React.createElement("div", {
		key: cmd,
		style: {
			...panel,
			fontSize: 23,
			display: "flex",
			gap: 28
		}
	}, /* @__PURE__ */ React.createElement("b", { style: { color: gold } }, [
		"浏览历史",
		"版本与半期",
		"角色记录",
		"装备详情"
	][i]), cmd))), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 19,
		lineHeight: 1.6,
		color: "#687080"
	} }, "每个半期单独记录", rail ? "" : "，集录祈愿另列", "。仅供历史查询，当期安排以游戏公告为准。"));
}

export { PoolHistoryCard as default };