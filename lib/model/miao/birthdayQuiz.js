import { getArtworkLoader } from "./artwork.js";
import birthdayPosts_default from "../../assets/character/birthdayPosts.js";
import { greetingPage } from "./birthdaySource.js";
import { cached } from "./wiki.js";
import { randomInt } from "node:crypto";
import * as mhy from "alemonjs-mhy";

// src/model/miao/birthdayQuiz.ts
function latestGreetings(items) {
	const byName = /* @__PURE__ */ new Map();
	for (const g of items) {
		const prev = byName.get(g.name);
		if (!prev || g.date > prev.date) byName.set(g.name, g);
	}
	return [...byName.values()];
}
async function greetings() {
	const key = "birthday-official-gs-v1";
	const previous = await cached(key, 0, () => Promise.resolve([]), true);
	return latestGreetings([...await cached(key, 216e5, async () => latestGreetings([...(await greetingPage()).rows, ...previous ?? []])).catch(() => null) ?? [], ...birthdayPosts_default]);
}
async function puzzleArt(puzzle) {
	const prepare = getArtworkLoader(mhy);
	if (typeof prepare !== "function") return;
	const item = { icon: puzzle.url + "?x-oss-process=image/resize,w_960/quality,q_90/format,webp" };
	await prepare([item]).catch(() => void 0);
	return item.icon.startsWith("data:image/") ? item.icon : void 0;
}
async function choosePuzzle(names) {
	const available = (await greetings()).filter((x) => names.has(x.name));
	for (let tries = 0; tries < 2 && available.length; tries++) {
		const [{ url, post, date, name }] = available.splice(randomInt(available.length), 1);
		const puzzle = {
			url,
			post,
			date,
			x: randomInt(2) ? randomInt(9, 31) : randomInt(70, 92),
			y: randomInt(28, 76)
		};
		if (await puzzleArt(puzzle)) return {
			name,
			puzzle
		};
	}
}

export { choosePuzzle, greetings, latestGreetings, puzzleArt };