import { targetLevel } from "../../model/miao/enemyLevel.js";
import { renderComponentIsHtmlToBuffer } from "../../model/renderCard.js";
import { miaoRouteRules } from "../../constants/mihoyo.js";
import { gearText, snapshot } from "../../model/miao/gearSnapshot.js";
import { labels, profileArt, slots } from "../../model/miao/profileArt.js";
import { reportArt, reportPage } from "../../model/miao/report.js";
import { damage } from "../../model/miao/damage.js";
import GearSnapshotCard from "../../img/views/GearSnapshotCard.js";
import ProfileListCard from "../../img/views/ProfileListCard.js";
import ProfileDetailCard from "../../img/views/ProfileDetailCard.js";
import ArtifactListCard from "../../img/views/ArtifactListCard.js";
import DamageCard from "../../img/views/DamageCard.js";
import { missingUidReply, sendRows } from "./libraryReply.js";
import { getUserMainUid } from "alemonjs-mhy";
import { createEvent } from "alemonjs";

// src/response/miao/gearSnapshot.ts
var gearSnapshot_default = async (e) => {
	const event = createEvent({
		event: e,
		selects: [
			"private.message.create",
			"private.interaction.create",
			"message.create",
			"interaction.create"
		]
	});
	const help = ["面板帮助", "/喵喵面板帮助"];
	const list = ["快照列表", "/原神装备快照"];
	const menu = [list, help];
	const reply = (msg, buttons = menu) => sendRows(event, false, [buttons], msg);
	if (!event.name.startsWith("private.")) return reply("装备快照仅限私聊管理，请私聊发送 /原神装备快照。", [help]);
	const text = e.MessageText.trim();
	const groups = miaoRouteRules.gearSnapshot.exec(text)?.groups;
	if (!groups) return;
	const op = groups.op;
	const args = (groups.args ?? "").trim().replace(/(?:^|\s+)第\d{1,3}页$/, "");
	const getUid = () => getUserMainUid(event.UserId, "gs");
	const d = await snapshot(event, getUid, op, args).catch(() => "快照或展示柜暂时不可用，请稍后重试。");
	if (typeof d === "string") return reply(d);
	if (d.kind === "uid") return missingUidReply(event, "gs", "backup");
	const uid = d.uid;
	if (d.kind === "confirm") return reply("确认" + d.label + " UID " + uid + " 的「" + d.name + "」？\n此操作无法撤销，请在 60 秒内确认。", [["确认" + d.label, d.command], ["取消", "/原神取消快照操作 " + d.ticket]]);
	if (d.kind === "list") {
		if (d.notice) {
			if (op.includes("删除") || op.includes("移除") || op.includes("清除")) return reply(d.notice);
			const saved = d.list[0];
			if (!saved) return reply(d.notice);
			return reply([
				d.notice,
				"",
				"角色　" + saved.avatars.length + " 位",
				"数据时间　" + saved.at
			].join("\n"), [
				["查看", "/原神快照面板 @" + saved.id],
				["对比", "/原神快照对比 @" + saved.id],
				["列表", list[1]]
			]);
		}
		const page = reportPage(text, d.list, 4);
		const manual = d.list.filter((s) => !s.auto).length;
		const rows = await Promise.all(page.items.map(async (item, i) => ({
			name: item.name,
			num: (page.page - 1) * 4 + i + 1,
			auto: item.auto,
			at: item.at,
			characters: await reportArt(item.avatars.map(({ name, rarity }) => ({
				name,
				rarity
			})))
		})));
		const data = {
			title: "装备快照",
			meta: "手动 " + manual + " / 50 · 自动 " + (d.list.length - manual) + " / 5" + (!d.list.length && d.baseline ? " · 已记录更新基线" : ""),
			uid,
			list: rows,
			label: page.label
		};
		const choices = page.items.map((x, i) => ["快照 " + rows[i].num, "/原神快照面板 @" + x.id]);
		return sendRows(event, renderComponentIsHtmlToBuffer(GearSnapshotCard, { data }), [
			choices,
			page.buttons,
			[
				["更新面板", "/原神更新面板"],
				...!d.list.length && d.baseline ? [["清除基线", "/原神删除全部快照"]] : [],
				help
			]
		].filter((row) => row.length), [
			data.title,
			...rows.map((x) => "#" + x.num + " " + x.name + " " + x.at),
			"私聊 /原神保存快照 名称"
		].join("\n"));
	}
	const key = " @" + d.item.id;
	const view = ["快照面板", "/原神快照面板" + key];
	const compare = ["还原清单", "/原神快照对比" + key];
	const gear = ["圣遗物", "/原神快照圣遗物" + key];
	const remove = ["删除快照", "/原神删除快照" + key];
	const tag = "快照 · " + d.item.name;
	if (d.kind === "diff") {
		const filtered = compare[1] + (d.filters.length ? " " + d.filters.join(" ") : "");
		const page = reportPage(filtered + (d.detail ? " 详细" : "") + (text.match(/\s+第\d+页$/)?.[0] ?? ""), d.rows, d.detail ? 1 : 3);
		const names = page.items.some((a) => a.changes.some((c) => [c.target, c.worn].some((x) => x && /^\d+$/.test("setName" in x ? x.setName : x.name)))) ? await labels().catch(() => null) ?? {} : {};
		const rows = await reportArt(page.items.map((a) => ({
			...a,
			changes: a.changes.map((c) => ({
				slot: c.pos === 0 ? "武器" : slots.gs[c.pos - 1],
				target: gearText(c.target, names, d.detail, c.worn),
				worn: gearText(c.worn, names, d.detail, c.target),
				hint: !c.target ? "卸下当前装备" : c.holders.length ? "同属性 · " + c.holders.join("、") : "在背包或其他角色中核对"
			}))
		})));
		const data = {
			title: d.item.name,
			meta: d.item.at + " · " + d.rows.reduce((n, r) => n + r.changes.length, 0) + " 处变化",
			uid,
			rows,
			label: page.label
		};
		const fallback = rows.map((a) => a.name + (!a.visible ? " 当前未展示" : !a.changes.length ? " 配装一致" : "\n" + a.changes.map((c) => c.slot + " → " + c.target + " " + c.hint).join("\n"))).join("\n");
		const mode = d.detail ? ["精简清单", filtered] : ["词条详情", filtered + " 详细"];
		return sendRows(event, renderComponentIsHtmlToBuffer(GearSnapshotCard, { data }), [page.buttons, [
			mode,
			view,
			list
		]].filter((row) => row.length), fallback);
	}
	const avatars = await profileArt(d.avatars, "gs");
	const avatar = avatars[0];
	const available = d.avatars.map((a) => [a.name, view[1] + " " + a.name]);
	const selection = reportPage(text, available, 6);
	const tools = [
		compare,
		gear,
		list,
		remove
	];
	if (op.endsWith("圣遗物")) return sendRows(event, renderComponentIsHtmlToBuffer(ArtifactListCard, { data: {
		uid,
		game: "gs",
		avatars,
		snapshot: tag
	} }), [[
		view,
		compare,
		list
	]], tag + " · " + avatars.map((a) => a.name).join("、"));
	if (op.endsWith("伤害") && avatars.length > 1) return sendRows(event, false, [
		selection.items.map(([name]) => [name, "/原神快照伤害" + key + " " + name]),
		selection.buttons,
		[view, list]
	], selection.label + " · 请选择角色\n/原神快照伤害 " + d.item.name + " " + avatar.name);
	if (avatars.length === 1) {
		const panel = ["角色面板", view[1] + " " + avatar.name];
		const estimate = ["快照伤害", "/原神快照伤害" + key + " " + avatar.name];
		const fallback = [
			tag,
			avatar.name + " Lv." + avatar.level,
			avatar.weapon?.name,
			...(avatar.stats ?? []).slice(0, 6).map((x) => x.name + " " + x.value)
		].filter(Boolean).join("\n");
		if (op.endsWith("伤害")) {
			const report = damage("gs", avatar, "", "", d.item.avatars, await targetLevel(event, "gs"));
			if (typeof report === "string") return reply(report, [panel, list]);
			return sendRows(event, renderComponentIsHtmlToBuffer(DamageCard, { data: {
				uid,
				avatar,
				report,
				snapshot: tag
			} }), [[
				panel,
				compare,
				list
			]], [
				fallback,
				"目标 Lv." + report.level,
				...report.totals.map((t) => t.title + " · 期望 " + t.expected),
				...report.rows.map((r) => r.title + " · 期望 " + r.expected + (r.dot ? "" : " · 暴击 " + r.critical)),
				...report.heals.map((r) => r.title + " · 治疗 " + r.value),
				report.shield && "护盾 " + report.shield.value
			].filter(Boolean).join("\n"));
		}
		return sendRows(event, renderComponentIsHtmlToBuffer(ProfileDetailCard, { data: {
			game: "gs",
			uid,
			avatar,
			snapshot: tag
		} }), [[estimate, view], tools], fallback);
	}
	const data = {
		game: "gs",
		uid,
		avatars: avatars.slice((selection.page - 1) * 6, selection.page * 6),
		nickname: tag + " · " + selection.label,
		level: 0,
		signature: "",
		updateTime: d.item.at,
		servName: "历史展示柜"
	};
	return sendRows(event, renderComponentIsHtmlToBuffer(ProfileListCard, { data }), [
		selection.items.slice(0, 3),
		selection.items.slice(3),
		selection.buttons,
		tools
	].filter((row) => row.length), tag + " · " + selection.label + "\n" + data.avatars.map((a) => a.name + " Lv." + a.level).join("\n"));
};

export { gearSnapshot_default as default };