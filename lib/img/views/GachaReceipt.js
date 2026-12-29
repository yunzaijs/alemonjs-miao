import { Metrics, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/GachaReceipt.tsx
function GachaReceipt({ data: d }) {
	const rail = d.game === "sr";
	const sum = (key) => d.rows.reduce((n, r) => n + r[key], 0);
	const grid = {
		display: "grid",
		gridTemplateColumns: "2fr repeat(3,1fr)",
		textAlign: "right",
		alignItems: "center",
		padding: "19px 21px",
		fontSize: 22
	};
	return /* @__PURE__ */ React.createElement(Page, {
		game: d.game,
		kind: "gacha-receipt",
		title: (rail ? "跃迁" : "祈愿") + "记录更新",
		uid: d.uid,
		tag: d.archive ? "历史导入" : "官方链接",
		meta: sum("added") ? "已合并到当前角色存档" : "没有新增记录，已保留原存档",
		footer: "仅统计当前用户绑定的游戏角色 · 记录按卡池与 ID 去重"
	}, /* @__PURE__ */ React.createElement(Metrics, { items: [
		[d.archive ? "本批记录" : "本次读取", sum("received")],
		["新增记录", sum("added")],
		["累计抽数", sum("total")]
	] }), /* @__PURE__ */ React.createElement(Section, {
		title: "分池明细",
		extra: d.archive ? "历史记录合并" : "官方接口可查范围"
	}, /* @__PURE__ */ React.createElement("div", { className: "paper" }, /* @__PURE__ */ React.createElement("div", { style: {
		...grid,
		color: "#806b52",
		background: "#e1cead44",
		fontSize: 19
	} }, /* @__PURE__ */ React.createElement("span", { style: { textAlign: "left" } }, "卡池"), /* @__PURE__ */ React.createElement("span", null, "读取"), /* @__PURE__ */ React.createElement("span", null, "新增"), /* @__PURE__ */ React.createElement("span", null, "累计")), d.rows.map((r) => /* @__PURE__ */ React.createElement("div", {
		key: r.name,
		style: {
			...grid,
			borderTop: "1px solid #927c581f"
		}
	}, /* @__PURE__ */ React.createElement("b", { style: { textAlign: "left" } }, r.name), /* @__PURE__ */ React.createElement("span", null, r.received), /* @__PURE__ */ React.createElement("b", { style: { color: r.added ? "#338167" : "#888" } }, r.added ? "+" + r.added : "0"), /* @__PURE__ */ React.createElement("b", null, r.total))))), /* @__PURE__ */ React.createElement(Section, { title: "记录说明" }, /* @__PURE__ */ React.createElement("div", {
		className: "paper",
		style: {
			padding: 20,
			fontSize: 20,
			lineHeight: 1.7
		}
	}, "本次重复 ", sum("received") - sum("added"), " 条。", d.archive ? "导入不改变已有链接授权。" : "链接授权最多保留 24 小时。", "可用下方按钮查看累计统计和角色池明细。")));
}

export { GachaReceipt as default };