import { Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/PanelCovers.tsx
function PanelCovers({ data: d }) {
	const rail = d.game === "sr";
	return /* @__PURE__ */ React.createElement(Page, {
		game: d.game,
		title: d.name + " · 面板图",
		kind: "panel-covers",
		tag: d.manage ? "删除管理" : "配图列表",
		meta: d.manage ? "选择要删除的编号 · 下一步确认" : "角色面板 · 横幅预览",
		scene: d.items.find((i) => i.active)?.src,
		footer: "仅机器人主人可更换与删除配图"
	}, /* @__PURE__ */ React.createElement(Section, {
		title: d.manage ? "选择要删除的配图" : "配图列表",
		extra: d.items.length + " / 6"
	}, /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gridTemplateColumns: d.items.length > 2 ? "repeat(2,minmax(0,1fr))" : "1fr",
		gap: 12
	} }, d.items.map((item) => /* @__PURE__ */ React.createElement("div", {
		key: item.slot,
		style: {
			background: rail ? "#f1f1f1" : "#f6f1e8",
			padding: "14px 18px",
			marginBottom: 4,
			borderRadius: rail ? 4 : 16,
			border: rail ? "2px dashed #bdbdbd" : "4px double #d8c9ac"
		}
	}, /* @__PURE__ */ React.createElement("img", {
		src: item.src,
		style: {
			width: "100%",
			aspectRatio: "2.65",
			objectFit: "cover",
			display: "block",
			borderRadius: rail ? 2 : 10
		}
	}), /* @__PURE__ */ React.createElement("div", { style: {
		display: "flex",
		alignItems: "center",
		gap: 16,
		marginTop: 12,
		fontSize: 22,
		color: "#39475b"
	} }, /* @__PURE__ */ React.createElement("b", null, "编号 0", item.slot), item.active && /* @__PURE__ */ React.createElement("b", { style: {
		background: rail ? "#ffc755" : "#e3cca1",
		padding: "3px 14px",
		borderRadius: 16,
		fontSize: 18
	} }, "使用中"))))), !d.items.length && /* @__PURE__ */ React.createElement("div", {
		className: "paper",
		style: {
			padding: 30,
			fontSize: 22
		}
	}, "当前使用游戏默认封面。主人可附图发送", /* @__PURE__ */ React.createElement("br", null), rail ? "/星铁" : "/原神", "上传", d.name, "面板图")));
}

export { PanelCovers as default };