import { Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/VersionCard.tsx
const COMMAND_LIST = [
	{
		cmd: "/喵喵帮助",
		desc: "查看帮助菜单"
	},
	{
		cmd: "/胡桃面板",
		desc: "查看角色面板详情"
	},
	{
		cmd: "/喵喵更新面板",
		desc: "更新面板数据"
	},
	{
		cmd: "/胡桃天赋",
		desc: "查看角色天赋信息"
	},
	{
		cmd: "/胡桃命座",
		desc: "查看角色命座信息"
	},
	{
		cmd: "/胡桃资料",
		desc: "查看角色基础资料"
	},
	{
		cmd: "/喵喵圣遗物列表",
		desc: "查看圣遗物总览"
	},
	{
		cmd: "/喵喵深渊使用率",
		desc: "查看社区样本统计"
	},
	{
		cmd: "/胡桃排名",
		desc: "查看角色排名"
	},
	{
		cmd: "/喵喵设置",
		desc: "查看插件设置"
	}
];
function VersionCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(Page, {
		kind: "version",
		game: "common",
		title: d.name,
		tag: "版本信息",
		meta: d.author
	}, /* @__PURE__ */ React.createElement("div", { className: "paper release" }, /* @__PURE__ */ React.createElement("b", null, d.version), /* @__PURE__ */ React.createElement("p", null, d.description)), /* @__PURE__ */ React.createElement(Section, { title: "指令索引" }, /* @__PURE__ */ React.createElement("div", { className: "index" }, COMMAND_LIST.map((c) => /* @__PURE__ */ React.createElement("div", { key: c.cmd }, /* @__PURE__ */ React.createElement("strong", null, c.cmd), /* @__PURE__ */ React.createElement("span", null, c.desc))))));
}

export { VersionCard as default };