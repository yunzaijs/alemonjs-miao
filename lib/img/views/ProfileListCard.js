import { calcRankValues } from "../../model/miao/profileRank.js";
import { Empty, Face, Gear, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/ProfileListCard.tsx
function ProfileListCard({ data: d }) {
	return /* @__PURE__ */ React.createElement(Page, {
		game: d.game,
		title: d.nickname || "面板列表",
		uid: d.uid,
		meta: d.level ? "Lv." + d.level : void 0,
		kind: "profiles",
		tag: d.stale ? "历史面板" : d.reload ? "本地重算" : d.cached ? "缓存面板" : "面板列表",
		footer: d.source ?? [d.servName ?? (d.game === "sr" ? "Mihomo" : "Enka"), d.updateTime].filter(Boolean).join(" · ")
	}, d.source && !d.stale && /* @__PURE__ */ React.createElement("div", {
		className: "paper",
		style: {
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between",
			padding: "16px 22px",
			borderLeft: "5px solid " + (d.game === "sr" ? "#f2b64b" : "#c7a370")
		}
	}, /* @__PURE__ */ React.createElement("b", null, d.cached ? "本地缓存" : "本次拉取"), /* @__PURE__ */ React.createElement("span", null, "北京时间 ", d.updateTime)), d.stale && /* @__PURE__ */ React.createElement(Section, {
		title: "历史展示柜",
		extra: "历史数据"
	}, /* @__PURE__ */ React.createElement("div", { className: "paper" }, "上次成功查询于 ", d.updateTime, "，以下配装可能已变化。")), /* @__PURE__ */ React.createElement(Section, {
		title: "角色展示",
		extra: d.avatars.length + " 位"
	}, !d.avatars.length && /* @__PURE__ */ React.createElement(Empty, null, "暂无公开角色"), d.avatars.map((a) => /* @__PURE__ */ React.createElement("div", {
		key: a.id,
		className: "paper profile-row"
	}, /* @__PURE__ */ React.createElement(Face, {
		game: d.game,
		src: a.icon,
		name: a.name,
		star: a.rarity
	}), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("h3", null, a.name, " ", /* @__PURE__ */ React.createElement("em", null, a.element)), /* @__PURE__ */ React.createElement("b", null, "Lv.", a.level, " · ", a.cons, d.game === "sr" ? "魂" : "命")), d.reload && a.artifacts?.length ? /* @__PURE__ */ React.createElement("p", null, "装备评分 ", calcRankValues(a).mark?.toFixed(1) ?? "—", " · 双暴 ", calcRankValues(a).crit?.toFixed(1) ?? "—") : null, /* @__PURE__ */ React.createElement(Gear, {
		game: d.game,
		avatar: a
	}))))), /* @__PURE__ */ React.createElement("p", { className: "note" }, "发送 /", d.game === "sr" ? "星铁" : "原神", "角色名面板 ", d.uid, " 查看对应展示柜"));
}

export { ProfileListCard as default };