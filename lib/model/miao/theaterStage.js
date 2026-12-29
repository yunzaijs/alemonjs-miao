import theaterStages_default from "../../assets/gs/theaterStages.js";

// src/model/miao/theaterStage.ts
function theaterStage(input = "", now = Date.now()) {
	const dates = Object.keys(theaterStages_default).sort();
	const local = new Date(now + 144e5);
	const current = local.getUTCFullYear() * 12 + local.getUTCMonth() - (input === "上期" ? 1 : 0);
	const month = !input || ["本期", "上期"].includes(input) ? String(Math.floor(current / 12) * 100 + current % 12 + 1) : input;
	const index = dates.indexOf(month);
	if (index < 0) return "暂未收录该月份，剧诗舞台范围 " + dates[0] + " 至 " + dates.at(-1) + "。";
	const stage = theaterStages_default[month];
	return {
		month,
		previous: dates[index - 1],
		next: dates[index + 1],
		difficulty: stage.difficulty,
		rows: stage.rows.map((r) => ({
			...r,
			title: r.challenge ? "圣牌挑战 " + (r.act === 4 ? "Ⅰ" : r.act === 7 ? "Ⅱ" : r.act) : "第 " + r.act + " 幕"
		}))
	};
}

export { theaterStage };