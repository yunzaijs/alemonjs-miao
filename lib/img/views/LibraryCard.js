import { Empty, Face, Page, Section } from "./CardKit.js";
import React from "react";

// src/img/views/LibraryCard.tsx
function LibraryCard({ data: d, faces = [], materialIcon }) {
	if (d.railMaterials && d.total) {
		const credit = d.singleMaterial === "信用点";
		const format = (v) => v === null ? "未知" : v === 0 ? "—" : credit ? v / 1e4 : v;
		return /* @__PURE__ */ React.createElement(Page, {
			game: "sr",
			title: d.singleMaterial ?? d.term,
			kind: "library",
			tag: "材料反查",
			meta: "培养需求 · " + d.total + " 位角色与形态",
			hero: materialIcon ? /* @__PURE__ */ React.createElement(Face, {
				name: d.singleMaterial ?? d.term,
				src: materialIcon,
				game: "sr",
				square: true
			}) : void 0
		}, /* @__PURE__ */ React.createElement(Section, {
			title: credit ? "晋阶与全行迹 · 万信用点" : "满级与全行迹",
			extra: d.page + " / " + d.pages + " 页"
		}, /* @__PURE__ */ React.createElement("style", null, ".needs{display:grid;grid-template-columns:minmax(0,1fr) repeat(3,85px) 108px;align-items:center;text-align:center;gap:6px;font-size:22px}.needs>div:first-child{text-align:left}.needs .amount{color:#906124;font-size:25px;white-space:nowrap}.needs .who{display:flex;gap:13px;align-items:center}.needs .who small{display:block;font-size:16px;color:#645f59;margin-top:4px}.needs .who .face{width:65px;height:65px;flex:none}.needs+.needs{border-top:1px solid #d6d2c9}.needs{padding:14px 0}.needs.caption{font-size:19px;color:#645f59}"), /* @__PURE__ */ React.createElement("div", {
			className: "paper",
			style: { padding: "8px 22px" }
		}, /* @__PURE__ */ React.createElement("div", { className: "needs caption" }, /* @__PURE__ */ React.createElement("div", null, "角色"), /* @__PURE__ */ React.createElement("span", null, "晋阶"), /* @__PURE__ */ React.createElement("span", null, "技能"), /* @__PURE__ */ React.createElement("span", null, "解锁"), /* @__PURE__ */ React.createElement("b", null, "合计")), d.items.map(({ role, uses }, i) => /* @__PURE__ */ React.createElement(React.Fragment, { key: role.name }, uses?.map((u, j) => /* @__PURE__ */ React.createElement("div", {
			className: "needs",
			key: u.id
		}, /* @__PURE__ */ React.createElement("div", { className: "who" }, j === 0 ? /* @__PURE__ */ React.createElement(Face, {
			name: role.name,
			src: faces[i],
			game: "sr",
			star: role.star
		}) : /* @__PURE__ */ React.createElement("span", { style: {
			width: 65,
			flex: "none"
		} }), /* @__PURE__ */ React.createElement("div", null, j === 0 && /* @__PURE__ */ React.createElement("b", null, role.name), /* @__PURE__ */ React.createElement("small", null, d.singleMaterial ? role.tags.join(" · ") : u.name))), /* @__PURE__ */ React.createElement("span", null, format(u.promotion)), /* @__PURE__ */ React.createElement("span", null, format(u.skill)), /* @__PURE__ */ React.createElement("span", null, format(u.extra)), /* @__PURE__ */ React.createElement("b", { className: "amount" }, format(u.num))))))), /* @__PURE__ */ React.createElement("div", { style: {
			fontSize: 18,
			marginTop: 16,
			color: "#615b53"
		} }, credit ? "不含角色经验升级费用。缺少逐级表时，技能费用与合计显示未知。" : "解锁含额外能力与属性节点。每行独立统计，未扣除背包库存。")));
	}
	const attrs = d.game === "sr" ? [
		"生命值",
		"攻击力",
		"防御力",
		"速度"
	] : [
		"生命值",
		"攻击力",
		"防御力"
	];
	return /* @__PURE__ */ React.createElement(Page, {
		game: d.game,
		title: d.mode,
		tag: d.mode === "角色筛选" && d.game === "gs" ? /沙|杯|头|冠|帽/.test(d.term) ? "默认权重 · 含并列" : "能力按技能文本推断" : "喵喵资料库",
		meta: d.term || "全部角色",
		kind: "library"
	}, /* @__PURE__ */ React.createElement(Section, {
		title: d.compare ? "角色基础属性" : "查询结果 · " + d.total + " 位",
		extra: d.compare ? "不含装备加成" : d.page + " / " + d.pages + " 页"
	}, !d.items.length ? /* @__PURE__ */ React.createElement(Empty, null, d.hint) : /* @__PURE__ */ React.createElement("div", { style: {
		display: "grid",
		gap: 12,
		gridTemplateColumns: d.compare ? "1fr 1fr" : "1fr",
		overflowWrap: "anywhere"
	} }, d.items.map(({ role: c, detail }, index) => /* @__PURE__ */ React.createElement("div", {
		key: c.name,
		style: {
			display: "flex",
			flexDirection: d.compare ? "column" : "row",
			gap: 16,
			padding: 18,
			alignItems: "center",
			background: d.game === "sr" ? "#edf0f5" : "#f6f0e7",
			borderRadius: 12,
			color: "#303c54",
			borderLeft: "5px solid " + (c.star === 5 ? "#d3a358" : "#9e88bf")
		}
	}, /* @__PURE__ */ React.createElement(Face, {
		src: faces[index],
		game: d.game,
		name: c.name,
		star: c.star
	}), /* @__PURE__ */ React.createElement("div", { style: {
		width: "100%",
		minWidth: 0,
		fontSize: 21,
		lineHeight: 1.6
	} }, /* @__PURE__ */ React.createElement("b", { style: { fontSize: 27 } }, c.name), /* @__PURE__ */ React.createElement("span", { style: {
		marginLeft: 12,
		color: "#885728"
	} }, c.star, "★"), /* @__PURE__ */ React.createElement("div", { style: { color: "#536581" } }, c.tags.filter(Boolean).join(" · ")), d.compare && /* @__PURE__ */ React.createElement("div", { style: { margin: "14px 0" } }, attrs.map((label, i) => /* @__PURE__ */ React.createElement("div", {
		key: label,
		style: {
			display: "flex",
			justifyContent: "space-between",
			borderTop: "1px solid #bbc3cf",
			padding: "9px 0"
		}
	}, label, /* @__PURE__ */ React.createElement("b", null, c.stats[i]))), /* @__PURE__ */ React.createElement("b", null, "培养材料")), /* @__PURE__ */ React.createElement("div", null, detail)))))));
}

export { LibraryCard as default };