import { Page, Section } from "./CardKit.js";
import { gsSources } from "../../model/miao/gsGuide.js";
import { collections } from "../../model/miao/communityGuide.js";
import React from "react";

// src/img/views/CommunityGuideCard.tsx
function CommunityGuideCard({ data: d, game, material = false }) {
	const gs = game === "gs";
	const label = material ? "培养材料" : gs ? "角色" : "代理人";
	const example = gs ? "/原神胡桃攻略" : "/绝区零艾莲攻略";
	const post = d?.selected;
	const footer = d?.stale ? "当前使用历史缓存，更新暂不可用" : "攻略由米游社作者发布 · 请核对发布时间与适用版本";
	const rows = d ? d.rows.map((p) => ({
		num: p.source,
		label: p.author,
		detail: p.title,
		date: p.date
	})) : (gs ? gsSources.map((x) => x[0]) : collections.map((x) => x[0])).map((author, i) => ({
		num: i + 1,
		label: author,
		detail: example + (i + 1),
		date: ""
	}));
	return /* @__PURE__ */ React.createElement(Page, {
		game,
		kind: "challenges",
		title: (d ? d.name + " · " : "") + label + "攻略",
		tag: post ? "来源 " + post.source : "米游社合集",
		meta: post ? post.author + " · " + post.date : d ? "各来源最近匹配帖 · 按发布时间排序" : "输入" + label + "名称和来源编号",
		footer
	}, post && d ? /* @__PURE__ */ React.createElement(Section, {
		title: "攻略配图 · " + d.page + " / " + d.pages,
		extra: post.date
	}, /* @__PURE__ */ React.createElement("div", { style: {
		padding: 15,
		background: "var(--paper)",
		borderRadius: 14
	} }, /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 23,
		lineHeight: 1.45,
		padding: "5px 10px 14px",
		color: "var(--accent)"
	} }, post.title), d.preview.icon.startsWith("data:image/") ? /* @__PURE__ */ React.createElement("img", {
		src: d.preview.icon,
		style: {
			display: "block",
			width: "100%",
			height: "auto",
			maxHeight: 4100,
			objectFit: "contain"
		}
	}) : /* @__PURE__ */ React.createElement("div", { style: {
		padding: 25,
		color: "var(--ink)"
	} }, "配图暂不可用，请通过下方按钮查看作者原帖。"))) : /* @__PURE__ */ React.createElement(Section, {
		title: d ? "来源索引" : "攻略来源",
		extra: d ? d.total + " 条 · " + d.page + "/" + d.pages + " 页" : "编号 1 – 7"
	}, rows.map((a) => /* @__PURE__ */ React.createElement("div", {
		key: a.num,
		style: {
			display: "flex",
			gap: 16,
			alignItems: "center",
			padding: 18,
			background: "var(--paper)",
			marginBottom: 10,
			borderRadius: 14
		}
	}, /* @__PURE__ */ React.createElement("b", { style: {
		fontSize: 28,
		background: "var(--accent)",
		color: gs ? "white" : "#131313",
		padding: "6px 15px",
		borderRadius: 9
	} }, a.num), /* @__PURE__ */ React.createElement("div", { style: {
		flex: 1,
		color: "var(--ink)",
		fontSize: 23
	} }, /* @__PURE__ */ React.createElement("strong", null, a.label), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 20,
		color: "var(--soft)",
		marginTop: 6
	} }, a.detail)), /* @__PURE__ */ React.createElement("small", { style: {
		color: "var(--accent)",
		fontSize: 19
	} }, a.date))), d && !rows.length && /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 24,
		padding: 24
	} }, d.missing.length ? "来源暂不可用或没有匹配帖" : material ? "未找到对应攻略，可查看本地素材或养成计算。" : "未找到对应攻略，请尝试其他来源。"), d && !!d.missing.length && /* @__PURE__ */ React.createElement("p", null, "暂不可用的来源 · ", d.missing.join("、")), !d && /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 22,
		lineHeight: 1.8,
		padding: 14
	} }, example, "all · 查看全部来源", /* @__PURE__ */ React.createElement("br", null), gs ? "/原神更新胡桃攻略4" : "/绝区零更新艾莲攻略4", " · 刷新指定合集")));
}

export { CommunityGuideCard as default };