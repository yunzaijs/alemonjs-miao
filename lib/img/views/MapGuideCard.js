import { Face, Page, Section } from "./CardKit.js";
import _lvy_asset_22_default from "../../_virtual/_lvy-asset_22.js";
import { GS_CHARACTER_DATA } from "../../assets/gs/character/index.js";
import React from "react";

// src/img/views/MapGuideCard.tsx
function mapUsers(resource) {
	return Object.values(GS_CHARACTER_DATA).filter((c) => c.materials?.specialty === resource).map((c) => ({
		name: String(c.name),
		star: Number(c.star),
		id: Number(c.id)
	}));
}
function MapGuideCard({ resource, users = mapUsers(resource) }) {
	return /* @__PURE__ */ React.createElement(Page, {
		kind: "map-guide",
		title: resource,
		tag: "采集指南",
		meta: "提瓦特大地图"
	}, /* @__PURE__ */ React.createElement(Section, {
		title: "官方地图",
		extra: "点位图片暂时不可用"
	}, /* @__PURE__ */ React.createElement("div", { className: "paper pair" }, /* @__PURE__ */ React.createElement("img", {
		alt: "原神官方地图二维码",
		src: _lvy_asset_22_default,
		width: "184",
		height: "184"
	}), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", null, "长按识别二维码，打开原神地图"), /* @__PURE__ */ React.createElement("p", null, "在地图的筛选栏搜索「", resource, "」，勾选资源查看分布。"), /* @__PURE__ */ React.createElement("small", null, "act.mihoyo.com")))), users.length > 0 && /* @__PURE__ */ React.createElement(Section, { title: "突破需要该特产的角色" }, /* @__PURE__ */ React.createElement("div", { className: "roster" }, users.map((c) => /* @__PURE__ */ React.createElement("div", { key: c.id }, /* @__PURE__ */ React.createElement(Face, {
		name: c.name,
		src: c.faceImg,
		star: c.star
	}), /* @__PURE__ */ React.createElement("b", null, c.name))))));
}

export { MapGuideCard as default, mapUsers };