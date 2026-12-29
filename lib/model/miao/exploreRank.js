import { resetBoard, runBoard } from "./groupBoard.js";

// src/model/miao/exploreRank.ts
const categories = {
	gsChest: "宝箱",
	gsAchievement: "成就"
};
function exploreBoard(e, mode, action, read) {
	return runBoard(e, mode, action, async (id, m) => {
		const d = await read(id, m);
		if (!d || !/^\d{9,10}$/.test(d.uid) || !Number.isSafeInteger(d.score) || d.score < 0) return;
		return {
			...d,
			start: 0,
			end: 0
		};
	}, (d) => ({
		values: [d.score],
		label: String(d.score),
		detail: ""
	}), "gs");
}
function resetExploreRank(e) {
	return resetBoard(e, "gs", categories);
}

export { categories, exploreBoard, resetExploreRank };