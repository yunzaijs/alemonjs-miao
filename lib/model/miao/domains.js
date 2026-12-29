// src/model/miao/domains.ts
const domains = [
	{
		name: "仲夏庭园",
		sets: ["如雷的盛怒", "平息鸣雷的尊者"],
		aliases: [
			"雷本",
			"雷套",
			"如雷",
			"平雷"
		]
	},
	{
		name: "铭记之谷",
		sets: ["翠绿之影", "被怜爱的少女"],
		aliases: [
			"风本",
			"少女",
			"风套"
		]
	},
	{
		name: "孤云凌霄之处",
		sets: ["悠古的磐岩", "逆飞的流星"],
		aliases: [
			"岩本",
			"岩套",
			"磐岩",
			"流星"
		]
	},
	{
		name: "无妄引咎密宫",
		sets: ["炽烈的炎之魔女", "渡过烈火的贤人"],
		aliases: [
			"火本",
			"火套",
			"魔女",
			"渡火"
		]
	},
	{
		name: "华池岩岫",
		sets: ["染血的骑士道", "昔日宗室之仪"],
		aliases: [
			"骑士",
			"宗室",
			"骑士染血之时"
		]
	},
	{
		name: "芬德尼尔之顶",
		sets: ["冰风迷途的勇士", "沉沦之心"],
		aliases: [
			"冰本",
			"水本",
			"冰套",
			"水套"
		]
	},
	{
		name: "山脊守望",
		sets: ["千岩牢固", "苍白之火"],
		aliases: ["千岩", "苍白"]
	},
	{
		name: "椛染之庭",
		sets: ["绝缘之旗印", "追忆之注连"],
		aliases: ["绝缘", "追忆"]
	},
	{
		name: "沉眠之庭",
		sets: ["华馆梦醒形骸记", "海染砗磲"],
		aliases: [
			"华冠",
			"华馆",
			"海染"
		]
	},
	{
		name: "岩中幽谷",
		sets: ["辰砂往生录", "来歆余响"],
		aliases: ["辰砂", "余响"]
	},
	{
		name: "缘觉塔",
		sets: ["深林的记忆", "饰金之梦"],
		aliases: [
			"草本",
			"草套",
			"深林",
			"饰金"
		]
	},
	{
		name: "赤金的城墟",
		sets: ["乐园遗落之花", "沙上楼阁史话"],
		aliases: ["楼阁", "乐园"]
	},
	{
		name: "熔铁的孤塞",
		sets: ["水仙之梦", "花海甘露之光"],
		aliases: [
			"水仙",
			"新水套",
			"花海",
			"甘露"
		]
	},
	{
		name: "罪祸的终末",
		sets: ["逐影猎人", "黄金剧团"],
		aliases: [
			"逐影",
			"猎人",
			"黄金",
			"剧团"
		]
	},
	{
		name: "临瀑之城",
		sets: ["昔时之歌", "回声之林夜话"],
		aliases: [
			"昔时",
			"回声",
			"回声之林"
		]
	},
	{
		name: "褪色的剧场",
		sets: ["谐律异想断章", "未竟的遐思"],
		aliases: ["谐律", "遐思"]
	},
	{
		name: "虹灵的净土",
		sets: ["烬城勇者绘卷", "黑曜秘典"],
		aliases: [
			"烬城",
			"秘典",
			"黑曜",
			"勇者"
		]
	},
	{
		name: "BOSS掉落",
		sets: ["角斗士的终幕礼", "流浪大地的乐团"],
		aliases: ["乐团", "角斗士"]
	},
	{
		name: "荒废砌造坞",
		sets: ["长夜之誓", "深廊终曲"],
		aliases: ["长夜", "深廊"]
	},
	{
		name: "霜凝的机枢",
		sets: ["穹境示现之夜", "纺月的夜歌"],
		aliases: ["穹境", "纺月"]
	},
	{
		name: "月童的库藏",
		sets: ["晨星与月的晓歌", "风起之日"],
		aliases: ["晨星", "风起"]
	},
	{
		name: "山风的荆冕",
		sets: ["影中沉凝的幻灭", "天之美赐"],
		aliases: ["幻灭", "美赐"]
	},
	{
		name: "逆悬的冰河",
		sets: ["血红之证", "炉火融炼之心"],
		aliases: ["血红", "炉火"]
	},
	{
		name: "影蚀的遗伤",
		sets: ["遥天奉翠华引", "肇史之遗"],
		aliases: ["遥天", "肇史"]
	}
];
function findDomain(keyword, explicit = false) {
	return domains.find((d) => d.name === keyword || (explicit || keyword.endsWith("本")) && (d.aliases.includes(keyword) || d.sets.includes(keyword)));
}
function domainList(text) {
	const page = Math.min(Math.ceil(domains.length / 6), Math.max(1, Number(text.match(/\d+/)?.[0] ?? 1)));
	return {
		page,
		pages: Math.ceil(domains.length / 6),
		items: domains.slice((page - 1) * 6, page * 6)
	};
}

export { domainList, domains, findDomain };