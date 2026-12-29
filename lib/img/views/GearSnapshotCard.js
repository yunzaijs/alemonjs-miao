import { Empty, Face, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/GearSnapshotCard.tsx
const box = {
	borderRadius: 16,
	padding: "18px 22px",
	background: "#f5efe6",
	border: "2px solid #e3d7c3",
	marginBottom: 16,
	color: "#39465c",
	fontSize: 22
};
function GearSnapshotCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(Page, {
		kind: "gear-snapshot",
		uid: d.uid,
		tag: "私聊 · 装备快照",
		title: d.title,
		meta: d.meta,
		footer: d.rows ? "同属性装备可能有多件 · 请在游戏内手动核对" : "私聊 /原神保存快照 名称 · 最后写入后保留 30 天"
	}, /* @__PURE__ */ React.createElement(Section, {
		title: d.rows ? "装备还原清单" : "我的配装",
		extra: d.label
	}, d.list?.length === 0 && /* @__PURE__ */ React.createElement(Empty, null, "暂无快照，发送 /原神保存快照 深渊"), d.list?.map((s) => /* @__PURE__ */ React.createElement("div", {
		key: s.num,
		style: box
	}, /* @__PURE__ */ React.createElement("div", { style: {
		display: "flex",
		alignItems: "center",
		gap: 12
	} }, /* @__PURE__ */ React.createElement("b", { style: { color: "#926937" } }, "#", s.num), /* @__PURE__ */ React.createElement("b", { style: {
		flex: 1,
		overflowWrap: "anywhere"
	} }, s.name), /* @__PURE__ */ React.createElement("span", { style: {
		color: "#806543",
		fontSize: 18
	} }, s.auto ? "自动" : "手动", " · ", s.at)), /* @__PURE__ */ React.createElement("div", { style: {
		display: "flex",
		alignItems: "center",
		gap: 8,
		marginTop: 14,
		flexWrap: "wrap"
	} }, s.characters.map((a) => /* @__PURE__ */ React.createElement(Face, {
		key: a.name,
		name: a.name,
		src: a.faceImg,
		star: a.rarity
	}))))), d.rows?.map((a) => /* @__PURE__ */ React.createElement("div", {
		key: a.name,
		style: box
	}, /* @__PURE__ */ React.createElement("div", { style: {
		display: "flex",
		alignItems: "center",
		gap: 14
	} }, /* @__PURE__ */ React.createElement(Face, {
		name: a.name,
		src: a.faceImg,
		star: a.rarity
	}), /* @__PURE__ */ React.createElement("b", { style: { flex: 1 } }, a.name), /* @__PURE__ */ React.createElement("b", { style: { color: a.changes.length ? "#996932" : "#517b74" } }, !a.visible ? "当前未展示" : a.changes.length ? a.changes.length + " 处变化" : "配装一致")), a.changes.map((c) => /* @__PURE__ */ React.createElement("div", {
		key: c.slot,
		style: {
			borderTop: "1px solid #d8cbb7",
			marginTop: 14,
			paddingTop: 12,
			lineHeight: 1.55
		}
	}, /* @__PURE__ */ React.createElement("div", { style: {
		display: "flex",
		justifyContent: "space-between",
		gap: 12
	} }, /* @__PURE__ */ React.createElement("b", null, c.slot), /* @__PURE__ */ React.createElement("span", { style: {
		color: "#84613c",
		fontSize: 18
	} }, c.hint)), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 19,
		color: "#6c737d"
	} }, "当前 · ", c.worn), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 20,
		color: "#875f32"
	} }, "目标 · ", c.target)))))));
}

export { GearSnapshotCard as default };