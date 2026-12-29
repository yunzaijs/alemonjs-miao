import { PullDistribution } from "./PullDistribution.js";
import { Metrics, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/ZzzGachaCard.tsx
const yellow = "#ffe100";
const card = {
	background: "#2c2d2f",
	padding: "15px 18px",
	borderRadius: 14,
	color: "#fcfcfc",
	fontSize: 22
};
const line = {
	display: "flex",
	alignItems: "center",
	justifyContent: "space-between",
	gap: 12
};
const instructions = [
	[
		"01",
		"绑定角色",
		"私聊发送 /绝区零绑定uid 加你的 UID。"
	],
	[
		"02",
		"刷新记录",
		"已登录米游社时，私聊发送 /绝区零刷新抽卡记录。也可单独私聊发送官方调频历史链接。"
	],
	[
		"03",
		"按频段查看",
		"/绝区零抽卡分析 查看六个频段，/绝区零独家记录 查看该频段所有等级。"
	]
];
function ZzzGachaCard({ data: d }) {
	const overview = d && !d.pool && !d.showAll;
	return /* @__PURE__ */ React.createElement(Page, {
		game: "zzz",
		kind: "challenges",
		title: d ? d.pool ? d.channels[0].title : d.showAll ? "调频记录" : "调频分析" : "调频帮助",
		tag: d ? "个人记录" : "六个频段",
		meta: d ? "UID " + d.uid + (d.notice ? " · " + d.notice : "") : "抽卡记录 · 导入与查看",
		footer: d ? "仅统计已导入记录 · 首次 S 级间隔可能不完整" : "链接含个人授权信息，请勿发到群内"
	}, d && /* @__PURE__ */ React.createElement(Metrics, { items: [
		["调频次数", d.count],
		["S 级", d.s],
		["A 级", d.a],
		["S 级占比", d.count ? (100 * d.s / d.count).toFixed(2) + "%" : "—"]
	] }), !d?.count && /* @__PURE__ */ React.createElement(Section, {
		title: "如何导入",
		extra: "仅限私聊"
	}, instructions.map(([id, title, body]) => /* @__PURE__ */ React.createElement("div", {
		key: id,
		style: {
			...card,
			marginBottom: 12
		}
	}, /* @__PURE__ */ React.createElement("b", { style: {
		color: yellow,
		fontSize: 26
	} }, id, " · ", title), /* @__PURE__ */ React.createElement("div", { style: {
		marginTop: 10,
		lineHeight: 1.55
	} }, body))), /* @__PURE__ */ React.createElement("div", { style: card }, "链接授权保存 24 小时。已导入记录按用户和 UID 分开保存，账号切换后不会混算。")), d && !!d.count && /* @__PURE__ */ React.createElement(React.Fragment, null, !d.showAll && /* @__PURE__ */ React.createElement(Section, {
		title: overview ? "频段总览" : "频段统计",
		extra: d.period
	}, /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: overview ? "1fr 1fr" : "1fr",
		gap: 10
	} }, d.channels.map((x) => /* @__PURE__ */ React.createElement("div", {
		key: x.id,
		style: {
			...card,
			opacity: x.count ? 1 : .65
		}
	}, /* @__PURE__ */ React.createElement("div", { style: line }, /* @__PURE__ */ React.createElement("b", { style: { fontSize: 25 } }, x.title), /* @__PURE__ */ React.createElement("b", { style: { color: yellow } }, x.count, " 抽")), /* @__PURE__ */ React.createElement("div", { style: {
		...line,
		fontSize: 20,
		marginTop: 12,
		color: "#c9c9ca"
	} }, /* @__PURE__ */ React.createElement("span", null, "S 级 ", x.top), /* @__PURE__ */ React.createElement("span", null, "已垫 ", x.sinceLabel), /* @__PURE__ */ React.createElement("span", null, "平均 ", x.avg || "—")))))), d.distribution && /* @__PURE__ */ React.createElement(PullDistribution, {
		game: "zzz",
		analysis: d.distribution
	}), /* @__PURE__ */ React.createElement(Section, {
		title: d.showAll ? "全部等级" : "S 级记录",
		extra: d.page + " / " + d.pages + " 页"
	}, !d.items.length && /* @__PURE__ */ React.createElement("div", { style: card }, "当前记录中暂无 S 级"), d.items.map((x, i) => {
		const color = x.grade === "S" ? "#ffab31" : x.grade === "A" ? "#c59aff" : "#8ecef9";
		return /* @__PURE__ */ React.createElement("div", {
			key: i,
			style: {
				...card,
				...line,
				marginBottom: 8,
				padding: "10px 16px",
				borderLeft: "6px solid " + color
			}
		}, /* @__PURE__ */ React.createElement("b", { style: {
			color,
			fontSize: 31,
			width: 25
		} }, x.grade), x.icon.startsWith("data:image/") ? /* @__PURE__ */ React.createElement("img", {
			src: x.icon,
			style: {
				width: 64,
				height: 64,
				borderRadius: 10,
				background: "#151515",
				objectFit: "contain"
			}
		}) : /* @__PURE__ */ React.createElement("b", { style: {
			fontSize: 18,
			color
		} }, x.itemType), /* @__PURE__ */ React.createElement("div", { style: { flex: 1 } }, /* @__PURE__ */ React.createElement("b", { style: { fontSize: 24 } }, x.name), /* @__PURE__ */ React.createElement("div", { style: {
			color: "#c6c6c6",
			marginTop: 5,
			fontSize: 18
		} }, x.channel, " · ", x.time)), /* @__PURE__ */ React.createElement("b", { style: { color: yellow } }, x.gap ? (x.partial ? "≥" : "") + x.gap + " 抽" : x.itemType));
	}))));
}

export { ZzzGachaCard as default };