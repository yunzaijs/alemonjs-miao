import { rankRoom, resetBoard, runBoard, valid } from "./groupBoard.js";

// src/model/miao/zzzRank.ts
const modes = {
	defense: ["式舆", "得分优先，同分比较评级"],
	assault: ["危局", "星数优先，同星比较得分"],
	hard: ["绝境", "高难关卡得分合计"],
	holo: ["拟境", "星数优先，再比用时、无伤次数"],
	front: ["临界推演", "按结算总分排列"],
	curtain: ["启幕编演", "按本期总分排列"],
	tower1: ["爬塔S1", "按最高层数排列"],
	tower2: ["爬塔S2", "层数优先，再比 MVP 次数"],
	tower3: ["爬塔S3", "依次比较积分、层数、MVP 次数"],
	tower4: ["爬塔S4", "依次比较积分、层数、MVP 次数"]
};
function modeOf(text) {
	if (text.includes("绝境")) return "hard";
	if (/危局|强袭/.test(text)) return "assault";
	if (/拟境|湮灭/.test(text)) return "holo";
	if (/临界|推演/.test(text)) return "front";
	if (/启幕|编演/.test(text)) return "curtain";
	if (/式舆|深渊|防卫/.test(text)) return "defense";
	return Object.keys(modes).find((x) => modes[x][0] === text.toUpperCase());
}
function points(d) {
	const { score, stars, elapsed, flawless, floor, mvp, mode } = d;
	const entry = (values, label, detail = "") => ({
		values,
		label,
		detail
	});
	switch (mode) {
		case "defense": {
			const rating = [
				"",
				"C",
				"B",
				"A",
				"S",
				"S+"
			].indexOf(d.rating ?? "");
			if (valid(score) && score > 0) return entry([score, Math.max(0, rating)], score + " 分", rating > 0 ? "评级 " + d.rating : "");
			break;
		}
		case "assault":
			if (valid(stars) && valid(score) && (score || stars)) return entry([stars, score], stars + " 星", score + " 分");
			break;
		case "holo":
			if (valid(stars) && valid(elapsed) && valid(flawless) && elapsed > 0) return entry([
				stars,
				-elapsed,
				flawless
			], stars + " 星", elapsed + " 秒 · 无伤 " + flawless + " 次");
			break;
		case "tower1":
		case "tower2":
		case "tower3":
		case "tower4":
			if (!valid(floor) || !floor) break;
			if (mode === "tower1") return entry([floor], floor + " 层");
			if (!valid(mvp)) break;
			if (mode === "tower2") return entry([floor, mvp], floor + " 层", "MVP " + mvp + " 次");
			if (valid(score)) return entry([
				score,
				floor,
				mvp
			], score + " 分", floor + " 层 · MVP " + mvp + " 次");
			break;
		default: if (valid(score) && score > 0) return entry([score], score + " 分");
	}
}
function zzzBoard(e, mode, action, read) {
	return runBoard(e, mode, action, read, points, "zzz");
}
function resetZzzRank(e) {
	return resetBoard(e, "zzz", modes);
}

export { modeOf, modes, points, rankRoom, resetZzzRank, zzzBoard };