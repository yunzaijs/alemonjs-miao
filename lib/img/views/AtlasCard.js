import { Face, Page, Section, clean } from "./CardKit.js";
import { ELEM_CN, WEAPON_CN, growAttrName } from "../../model/miao/gsData.js";
import React from "react";

// src/img/views/AtlasCard.tsx
function AtlasCard({ data: d }) {
	const g = d.gsData, s = d.srData;
	const attrs = g ? [
		["生命值", g.baseAttr.hp],
		["攻击力", g.baseAttr.atk],
		["防御力", g.baseAttr.def],
		[growAttrName(g.growAttr.key), g.growAttr.value + (g.growAttr.key === "mastery" ? "" : "%")]
	] : s?.baseAttr.map((a) => [a.name, a.num]) ?? [];
	const story = g ?? s;
	return /* @__PURE__ */ React.createElement(Page, {
		game: d.game,
		kind: "atlas",
		title: d.name,
		tag: d.section ?? "角色图鉴",
		hero: /* @__PURE__ */ React.createElement(Face, {
			name: d.name,
			game: d.game,
			src: d.faceImg,
			star: d.rarity
		}),
		meta: /* @__PURE__ */ React.createElement(React.Fragment, null, d.elementIcon && /* @__PURE__ */ React.createElement("img", { src: d.elementIcon }), d.pathIcon && /* @__PURE__ */ React.createElement("img", { src: d.pathIcon }), [
			s && d.name.endsWith("Pro") && "基础形态资料",
			g?.title,
			s?.path,
			g ? ELEM_CN[g.elem] || g.elem : d.element,
			g ? WEAPON_CN[g.weapon] || g.weapon : d.weaponType
		].filter(Boolean).join(" · "), "★".repeat(d.rarity ?? s?.rarity ?? g?.star ?? 0))
	}, !d.section && story && /* @__PURE__ */ React.createElement("div", { className: "paper bio" }, /* @__PURE__ */ React.createElement("p", null, clean(story.desc)), /* @__PURE__ */ React.createElement("div", { className: "tags" }, [
		g?.allegiance,
		g?.birthday,
		g?.astro,
		story.cncv && "中配 " + story.cncv,
		story.jpcv && "日配 " + story.jpcv
	].filter(Boolean).map((x, i) => /* @__PURE__ */ React.createElement("em", { key: i }, x)))), !d.section && !!attrs.length && /* @__PURE__ */ React.createElement(Section, { title: "基础属性" }, /* @__PURE__ */ React.createElement("div", { className: "attribute-table" }, attrs.map(([k, val], i) => /* @__PURE__ */ React.createElement("div", { key: i }, /* @__PURE__ */ React.createElement("small", null, k), /* @__PURE__ */ React.createElement("b", null, val))))), d.training && /* @__PURE__ */ React.createElement(React.Fragment, null, [
		"晋阶与周本",
		"行迹材料",
		"常规掉落"
	].map((title, i) => {
		const groups = d.training;
		const materials = i === 0 ? [
			...groups[0],
			...groups[3],
			...groups[4]
		] : groups[i === 1 ? 2 : 1];
		return /* @__PURE__ */ React.createElement(Section, {
			key: title,
			title,
			extra: i ? "低阶 → 高阶" : d.section === "全行迹材料" ? "含额外能力与属性节点" : "不含额外能力与属性节点"
		}, /* @__PURE__ */ React.createElement("div", {
			className: "paper",
			style: {
				display: "grid",
				gridTemplateColumns: "repeat(3,minmax(0,1fr))",
				gap: 14
			}
		}, materials.map((x) => /* @__PURE__ */ React.createElement("div", {
			key: x.id,
			style: {
				textAlign: "center",
				padding: "8px 0"
			}
		}, x.icon ? /* @__PURE__ */ React.createElement("img", {
			style: {
				width: 66,
				height: 66,
				margin: "0 auto 6px",
				objectFit: "contain"
			},
			src: x.icon
		}) : /* @__PURE__ */ React.createElement("div", { style: {
			height: 66,
			lineHeight: "66px",
			marginBottom: 6,
			color: "#a68b60",
			fontSize: 30
		} }, "◇"), /* @__PURE__ */ React.createElement("div", { style: {
			fontSize: 18,
			lineHeight: 1.5
		} }, x.name), /* @__PURE__ */ React.createElement("b", { style: {
			fontSize: 30,
			color: "#956626"
		} }, "×", x.num), d.section === "全行迹材料" && /* @__PURE__ */ React.createElement("div", { style: {
			fontSize: 16,
			color: "#675c50"
		} }, x.extra ? "其中解锁 ×" + x.extra : "仅晋阶")))));
	}), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 17,
		color: "#625b55",
		marginTop: 18
	} }, "含角色晋阶材料，无需重复相加。未计经验、信用点和背包库存。")), (!d.section || d.section === "培养材料") && (!!g || !!s) && /* @__PURE__ */ React.createElement(Section, {
		title: s ? "角色晋阶材料" : "培养材料",
		extra: s ? "各阶段合计" : void 0
	}, /* @__PURE__ */ React.createElement("div", { className: "paper resources" }, s?.materials.map((m) => /* @__PURE__ */ React.createElement("div", { key: m.id }, m.icon && /* @__PURE__ */ React.createElement("img", { src: m.icon }), /* @__PURE__ */ React.createElement("span", null, m.name), /* @__PURE__ */ React.createElement("b", null, "×", m.num))), g && Object.values(g.materials).filter(Boolean).map((m, i) => /* @__PURE__ */ React.createElement("div", { key: i }, d.materialIcons?.[m] ? /* @__PURE__ */ React.createElement("img", { src: d.materialIcons[m] }) : /* @__PURE__ */ React.createElement("b", null, "◇"), m)))), g && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Lore, {
		title: "战斗天赋",
		items: g.talents
	}), /* @__PURE__ */ React.createElement(Lore, {
		title: "固有天赋",
		items: g.passives
	}), /* @__PURE__ */ React.createElement(Lore, {
		title: "命之座",
		items: g.constellations
	})), s && /* @__PURE__ */ React.createElement(React.Fragment, null, (!d.section || d.section === "行迹") && /* @__PURE__ */ React.createElement(Lore, {
		title: "行迹",
		items: s.skills.map((x) => ({
			name: x.name,
			icon: x.icon,
			desc: x.simple_desc ? [x.simple_desc] : [],
			label: x.type_text + " Lv." + x.max_level
		}))
	}), (!d.section || d.section === "星魂") && /* @__PURE__ */ React.createElement(Lore, {
		title: "星魂",
		items: s.eidolons.map((x) => ({
			name: x.name,
			icon: x.icon,
			desc: [x.effect]
		}))
	})));
}
function Lore({ title, items }) {
	if (!items.length) return null;
	return /* @__PURE__ */ React.createElement(Section, { title }, /* @__PURE__ */ React.createElement("div", { className: "paper lore" }, items.map((x, i) => /* @__PURE__ */ React.createElement("div", { key: i }, /* @__PURE__ */ React.createElement("span", null, x.icon ? /* @__PURE__ */ React.createElement("img", { src: x.icon }) : String(i + 1).padStart(2, "0")), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "row" }, /* @__PURE__ */ React.createElement("h3", null, x.name), x.label && /* @__PURE__ */ React.createElement("em", null, x.label)), x.desc.map((p, j) => {
		const lines = clean(p).split("\n");
		if (!lines.some((line) => line.includes(" · 欢愉万相★"))) return /* @__PURE__ */ React.createElement("p", { key: j }, clean(p));
		return lines.map((line, k) => {
			const end = line.indexOf("：");
			return end > 0 && line.includes(" · 欢愉万相★") ? /* @__PURE__ */ React.createElement("div", {
				key: j + "-" + k,
				style: { marginTop: 14 }
			}, /* @__PURE__ */ React.createElement("small", null, line.slice(0, end)), /* @__PURE__ */ React.createElement("p", null, line.slice(end + 1))) : /* @__PURE__ */ React.createElement("p", { key: j + "-" + k }, line);
		});
	}), x.tableNames?.length ? /* @__PURE__ */ React.createElement("small", null, x.tableNames.map(clean).join(" · ")) : null)))));
}

export { Lore, AtlasCard as default };