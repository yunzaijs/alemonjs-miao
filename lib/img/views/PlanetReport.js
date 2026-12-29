import HTML from "./HTML.js";
import React from "react";

// src/img/views/PlanetReport.tsx
function LocalFrame({ title, caption, children }) {
	return /* @__PURE__ */ React.createElement(HTML, {
		game: "hyg",
		style: {
			margin: 0,
			width: 760
		}
	}, /* @__PURE__ */ React.createElement("div", { style: {
		padding: 32,
		background: "linear-gradient(135deg,#184e59,#5eb6a0)",
		textAlign: "left",
		color: "white"
	} }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 22 } }, "星布谷地 · ", caption), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 40,
		fontWeight: 800,
		margin: "12px 0 24px"
	} }, title), /* @__PURE__ */ React.createElement("div", { style: {
		borderRadius: 24,
		background: "#fffdf5",
		padding: 22,
		color: "#224e50"
	} }, children)));
}
const planetGuide = [{
	title: "个人成长",
	note: "手动保存，最多保留 60 次，连续 90 天未更新后过期。",
	items: [
		["/星布保存快照", "仅保存到个人记录"],
		["/星布成长记录", "最近 10 次快照"],
		["/星布成长对比", "与上次快照对比"],
		["/星布周报", "与 7 天前的快照对比"]
	]
}, {
	title: "群内排行",
	note: "主动提交后，群内可见游戏昵称和六项指标。仅展示近 30 天的提交。",
	items: [
		["/星布提交排名", "公开到当前群"],
		["/星布退出排名", "移除本群记录"],
		["/星布房屋排名", "房屋评分"],
		["/星布露卡树排名", "露卡树等级"],
		["/星布收藏排名", "收藏完成率"],
		["/星布图鉴排名", "图鉴收集数量"],
		["/星布居邻排名", "居邻数量"],
		["/星布入住排名", "入住天数"]
	]
}];
function PlanetReport({ data: { title, lines, Frame = LocalFrame } }) {
	const guide = title === "喵喵帮助";
	const comparison = (title === "成长对比" || title === "周报") && lines.length > 2;
	return /* @__PURE__ */ React.createElement(Frame, {
		game: "hyg",
		title: guide ? "成长与排行" : title,
		caption: guide ? "喵喵指令手册" : "喵喵 · " + (title.includes("排") ? "群内排行" : "个人记录")
	}, guide ? planetGuide.map((g) => /* @__PURE__ */ React.createElement(React.Fragment, { key: g.title }, /* @__PURE__ */ React.createElement("h2", null, g.title), /* @__PURE__ */ React.createElement("div", { className: "box" }, /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: "1fr 1fr",
		gap: 12
	} }, g.items.map(([command, desc]) => /* @__PURE__ */ React.createElement("div", {
		className: "guideEntry",
		key: command,
		style: {
			borderRadius: 16,
			background: "white"
		}
	}, /* @__PURE__ */ React.createElement("b", { style: {
		fontSize: 23,
		color: "#22776d"
	} }, command), /* @__PURE__ */ React.createElement("small", null, desc)))), /* @__PURE__ */ React.createElement("div", { style: {
		margin: "14px 5px 0",
		fontSize: 20,
		lineHeight: 1.5,
		color: "#46685a"
	} }, g.note)))) : /* @__PURE__ */ React.createElement(React.Fragment, null, comparison && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("h2", { style: { overflowWrap: "anywhere" } }, lines[0]), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 21,
		color: "#537369",
		marginBottom: 16
	} }, lines[1])), /* @__PURE__ */ React.createElement("div", { className: "box" }, lines.slice(comparison ? 2 : 0).map((line, i) => {
		const parts = comparison ? line.split("　") : [];
		return /* @__PURE__ */ React.createElement("div", {
			key: i,
			style: {
				padding: "16px 12px",
				borderTop: i ? "1px solid #d2e8db" : void 0,
				fontSize: 23,
				lineHeight: 1.5,
				overflowWrap: "anywhere",
				...comparison ? {
					display: "grid",
					gridTemplateColumns: "124px 1fr auto",
					alignItems: "center"
				} : {}
			}
		}, comparison ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("strong", null, parts[0]), /* @__PURE__ */ React.createElement("span", null, parts[1]), /* @__PURE__ */ React.createElement("b", { style: { color: parts[2]?.startsWith("-") ? "#a64c34" : "#22776d" } }, parts[2])) : line);
	}))));
}

export { PlanetReport as default, planetGuide };