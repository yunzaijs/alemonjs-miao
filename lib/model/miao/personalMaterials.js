import { GS_CHARACTER_DATA } from "../../assets/gs/character/index.js";
import weaponDomains_default from "../../assets/gs/weaponDomains.js";

// src/model/miao/personalMaterials.ts
function personalMaterials(schedule, roster, requested = 1) {
	const groups = [];
	const unique = [...new Map(roster.filter((x) => x.name).map((x) => [x.name, x])).values()].sort((a, b) => b.level - a.level);
	const talents = unique.map((a) => ({
		a,
		book: GS_CHARACTER_DATA[a.name]?.materials?.talent
	}));
	for (const row of schedule.domains) {
		for (const book of row.books) {
			const members = talents.filter((x) => x.book?.split("」")[0] === book.name.split("」")[0]).map((x) => x.a);
			if (members.length) groups.push({
				name: book.name.replace("教导", "哲学"),
				weapon: false,
				domain: row.study,
				icon: "",
				members
			});
		}
		for (const ore of row.ores) {
			const members = unique.filter((a) => a.weapon?.name && a.weapon.level < 90 && weaponDomains_default[a.weapon.name]?.startsWith(ore.name));
			if (members.length) groups.push({
				name: ore.name,
				weapon: true,
				domain: row.forge,
				icon: "",
				members
			});
		}
	}
	const blocks = groups.flatMap((g) => Array.from({ length: Math.ceil(g.members.length / 5) }, (_, i) => ({
		...g,
		members: g.members.slice(i * 5, i * 5 + 5)
	})));
	const pages = Math.max(1, Math.ceil(blocks.length / 4));
	const page = Math.min(pages, Math.max(1, requested));
	return {
		page,
		pages,
		label: schedule.label,
		groups: blocks.slice((page - 1) * 4, page * 4),
		characters: groups.filter((g) => !g.weapon).flatMap((g) => g.members).length,
		equipped: groups.filter((g) => g.weapon).flatMap((g) => g.members).length,
		domains: new Set(groups.map((g) => g.domain)).size
	};
}

export { personalMaterials };