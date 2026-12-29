// src/assets/sr/character/藿藿/data.json
var data_default = {
	id: "1217",
	name: "藿藿",
	rarity: 5,
	element: "风",
	path: "丰饶",
	jpcv: "長縄まりあ&平林剛",
	cncv: "葛子瑞&刘北辰",
	allegiance: "仙舟「罗浮」",
	sp: 140,
	affiliation: "",
	factions: "",
	baseAttr: {
		"atk": 601.5239999999999,
		"hp": 1358.2800000000002,
		"def": 509.355,
		"speed": 98,
		"cpct": 5,
		"cdmg": 50,
		"aggro": 100
	},
	growAttr: {},
	desc: "仙舟罗浮的十王司见习判官，被岁阳附身的狐人小女孩。 性格怯懦，弱小可怜，害怕种种怪异之事却肩负起勾摄邪魔的职责。",
	skills: [
		"121701",
		"121702",
		"121703",
		"121704",
		"121706",
		"121707"
	],
	eidolons: [
		{
			"id": "121701",
			"name": "岁阳寄体，妖邪依凭",
			"effect": "天赋产生的【禳命】持续时间延长1回合，且当藿藿拥有【禳命】时我方全体提高12%的速度。",
			"icon": "icon/skill/1217_rank1.png"
		},
		{
			"id": "121702",
			"name": "判官书符，镇尾锁灵",
			"effect": "当藿藿拥有【禳命】时，若我方目标受到致命攻击，不会陷入无法战斗状态，并立即回复等同于其自身生命上限50%的生命值，使【禳命】的持续回合数减1。该效果单场战斗中可以触发2次。",
			"icon": "icon/skill/1217_rank2.png"
		},
		{
			"id": "121703",
			"name": "贞凶体质，烛火招萤",
			"effect": "终结技等级+2，最多不超过15级；天赋等级+2，最多不超过15级。",
			"icon": "icon/skill/1217_skill.png"
		},
		{
			"id": "121704",
			"name": "坐卧不离，争拗难宁",
			"effect": "施放战技或触发天赋为我方目标提供治疗时，目标的当前生命值越低治疗量越高，最多使藿藿提供的治疗量提高80%。",
			"icon": "icon/skill/1217_rank4.png"
		},
		{
			"id": "121705",
			"name": "降妖捉鬼，十王敕令",
			"effect": "战技等级+2，最多不超过15级；普攻等级+1，最多不超过10级。",
			"icon": "icon/skill/1217_ultimate.png"
		},
		{
			"id": "121706",
			"name": "同休共戚，相须而行",
			"effect": "为我方目标提供治疗时，使目标造成的伤害提高50%，持续2回合。",
			"icon": "icon/skill/1217_rank6.png"
		}
	],
	skillsData: {
		"121701": {
			"id": "121701",
			"name": "令旗•征风召雨",
			"max_level": 9,
			"element": "Wind",
			"type": "Normal",
			"type_text": "普攻",
			"effect": "SingleAttack",
			"effect_text": "单攻",
			"simple_desc": "对敌方单体造成少量风属性伤害。",
			"desc": "对指定敌方单体造成等同于藿藿<span class=\"textColor\">25%/30%/35%/40%/45%/50%/55%/60%/65%</span>生命上限的风属性伤害。",
			"params": [
				[.25],
				[.3],
				[.35],
				[.4],
				[.45],
				[.5],
				[.55],
				[.6],
				[.65]
			],
			"icon": "icon/skill/1217_basic_atk.png",
			"AttributeBuff": []
		},
		"121702": {
			"id": "121702",
			"name": "灵符•保命护身",
			"max_level": 15,
			"element": "",
			"type": "BPSkill",
			"type_text": "战技",
			"effect": "Restore",
			"effect_text": "回复",
			"simple_desc": "解除我方单体1个负面效果，并为我方单体及其相邻目标回复生命值。",
			"desc": "解除指定我方单体的<span class=\"textColor\">1</span>个负面效果，立即为指定我方单体回复等同于藿藿<span class=\"textColor\">14%/15%/16%/17%/18%/19%/20%/21%/22%/23%/24%</span>生命上限+<span class=\"textColor\">140/224/287/350/392/434/465.5/497/528.5/560/591.5/623/654.5/686/717.5</span>的生命值，同时为其相邻目标回复等同于藿藿<span class=\"textColor\">11%/12%/13%/14%/15%/16%/17%/18%/19%</span>生命上限+<span class=\"textColor\">112/179.2/229.6/280/313.6/347.2/372.4/397.6/422.8/448/473.2/498.4/523.6/548.8/574</span>的生命值。",
			"params": [
				[
					.14,
					140,
					.112,
					112,
					1
				],
				[
					.1488,
					224,
					.119,
					179.2,
					1
				],
				[
					.1575,
					287,
					.126,
					229.6,
					1
				],
				[
					.1663,
					350,
					.133,
					280,
					1
				],
				[
					.175,
					392,
					.14,
					313.6,
					1
				],
				[
					.182,
					434,
					.1456,
					347.2,
					1
				],
				[
					.189,
					465.5,
					.1512,
					372.4,
					1
				],
				[
					.196,
					497,
					.1568,
					397.6,
					1
				],
				[
					.203,
					528.5,
					.1624,
					422.8,
					1
				],
				[
					.21,
					560,
					.168,
					448,
					1
				],
				[
					.217,
					591.5,
					.1736,
					473.2,
					1
				],
				[
					.224,
					623,
					.1792,
					498.4,
					1
				],
				[
					.231,
					654.5,
					.1848,
					523.6,
					1
				],
				[
					.238,
					686,
					.1904,
					548.8,
					1
				],
				[
					.245,
					717.5,
					.196,
					574,
					1
				]
			],
			"icon": "icon/skill/1217_skill.png",
			"AttributeBuff": []
		},
		"121703": {
			"id": "121703",
			"name": "尾巴•遣神役鬼",
			"max_level": 15,
			"element": "",
			"type": "Ultra",
			"type_text": "终结技",
			"effect": "Support",
			"effect_text": "辅助",
			"simple_desc": "为除自身以外的队友恢复能量，并使其攻击力提高。",
			"desc": "为除自身以外的队友恢复等同于各自<span class=\"textColor\">15%/16%/17%/18%/19%/20%/21%/22%</span>能量上限的能量，同时使其攻击力提高<span class=\"textColor\">24%/25%/27%/28%/30%/32%/34%/36%/38%/40%/41%/43%/44%/46%/48%</span>，持续<span class=\"textColor\">2</span>回合。",
			"params": [
				[
					.15,
					.24,
					2
				],
				[
					.155,
					.256,
					2
				],
				[
					.16,
					.272,
					2
				],
				[
					.165,
					.288,
					2
				],
				[
					.17,
					.304,
					2
				],
				[
					.175,
					.32,
					2
				],
				[
					.1813,
					.34,
					2
				],
				[
					.1875,
					.36,
					2
				],
				[
					.1938,
					.38,
					2
				],
				[
					.2,
					.4,
					2
				],
				[
					.205,
					.416,
					2
				],
				[
					.21,
					.432,
					2
				],
				[
					.215,
					.448,
					2
				],
				[
					.22,
					.464,
					2
				],
				[
					.225,
					.48,
					2
				]
			],
			"icon": "icon/skill/1217_ultimate.png",
			"AttributeBuff": []
		},
		"121704": {
			"id": "121704",
			"name": "凭附•气通天真",
			"max_level": 15,
			"element": "",
			"type": "Talent",
			"type_text": "天赋",
			"effect": "Restore",
			"effect_text": "回复",
			"simple_desc": "施放战技后藿藿获得【禳命】。当藿藿拥有【禳命】时，我方目标回合开始或施放终结技时回复自身生命值，同时对每个生命值较低的我方目标各产生1次回复效果。触发【禳命】为我方目标提供治疗时，解除该目标1个负面效果。",
			"desc": "施放战技后藿藿获得【禳命】，持续<span class=\"textColor\">2</span>回合，藿藿每回合开始时持续回合数减1。当藿藿拥有【禳命】时，我方目标回合开始或施放终结技时回复自身等同于藿藿<span class=\"textColor\">3%/4%/5%</span>生命上限+<span class=\"textColor\">30/48/61.5/75/84/93/99.75/106.5/113.25/120/126.75/133.5/140.25/147/153.75</span>的生命值，同时对每个当前生命值百分比小于等于<span class=\"textColor\">50%</span>的我方目标各产生1次回复效果。\n触发【禳命】为我方目标提供治疗时，解除该目标<span class=\"textColor\">1</span>个负面效果，该效果可以触发<span class=\"textColor\">6</span>次，再次施放战技后将刷新效果可触发次数。",
			"params": [
				[
					2,
					1,
					.03,
					0,
					30,
					.5,
					6
				],
				[
					2,
					1,
					.0319,
					0,
					48,
					.5,
					6
				],
				[
					2,
					1,
					.0338,
					0,
					61.5,
					.5,
					6
				],
				[
					2,
					1,
					.0356,
					0,
					75,
					.5,
					6
				],
				[
					2,
					1,
					.0375,
					0,
					84,
					.5,
					6
				],
				[
					2,
					1,
					.039,
					0,
					93,
					.5,
					6
				],
				[
					2,
					1,
					.0405,
					0,
					99.75,
					.5,
					6
				],
				[
					2,
					1,
					.042,
					0,
					106.5,
					.5,
					6
				],
				[
					2,
					1,
					.0435,
					0,
					113.25,
					.5,
					6
				],
				[
					2,
					1,
					.045,
					0,
					120,
					.5,
					6
				],
				[
					2,
					1,
					.0465,
					0,
					126.75,
					.5,
					6
				],
				[
					2,
					1,
					.048,
					0,
					133.5,
					.5,
					6
				],
				[
					2,
					1,
					.0495,
					0,
					140.25,
					.5,
					6
				],
				[
					2,
					1,
					.051,
					0,
					147,
					.5,
					6
				],
				[
					2,
					1,
					.0525,
					0,
					153.75,
					.5,
					6
				]
			],
			"icon": "icon/skill/1217_talent.png",
			"AttributeBuff": []
		},
		"121706": {
			"id": "121706",
			"name": "攻击",
			"max_level": 1,
			"element": "Wind",
			"type": "MazeNormal",
			"type_text": "dev_连携",
			"effect": "MazeAttack",
			"effect_text": "",
			"simple_desc": "",
			"desc": "攻击敌人，进入战斗后削弱敌方目标对应属性韧性。",
			"params": [],
			"icon": "icon/skill/1217_basic_atk.png",
			"AttributeBuff": []
		},
		"121707": {
			"id": "121707",
			"name": "凶煞•劾压鬼物",
			"max_level": 1,
			"element": "",
			"type": "Maze",
			"type_text": "秘技",
			"effect": "Impair",
			"effect_text": "妨害",
			"simple_desc": "使周围的敌人陷入【魄散】状态。与陷入【魄散】状态的敌人进入战斗后，大概率使敌方目标攻击力降低。",
			"desc": "藿藿恐吓周围的敌人，使其陷入【魄散】状态。【魄散】状态下的敌人会向远离藿藿的方向逃跑，持续<span class=\"textColor\">10</span>秒。与陷入【魄散】状态的敌人进入战斗后，有<span class=\"textColor\">100%</span>的基础概率使敌方每个单体目标攻击力降低<span class=\"textColor\">25%</span>，持续<span class=\"textColor\">2</span>回合。",
			"params": [[
				1,
				.25,
				2,
				10
			]],
			"icon": "icon/skill/1217_technique.png",
			"AttributeBuff": []
		}
	},
	skill_tree: {
		"1217001": {
			"id": "1217001",
			"name": "",
			"max_level": 6,
			"desc": "",
			"params": [],
			"anchor": "Point01",
			"pre_points": [],
			"level_up_skills": [{
				"id": "121701",
				"num": 1
			}],
			"levels": [
				{
					"promotion": 0,
					"level": 0,
					"properties": [],
					"materials": []
				},
				{
					"promotion": 2,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 5e3
						},
						{
							"id": "110171",
							"num": 3
						},
						{
							"id": "113001",
							"num": 6
						}
					]
				},
				{
					"promotion": 3,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 1e4
						},
						{
							"id": "110172",
							"num": 3
						},
						{
							"id": "113002",
							"num": 3
						}
					]
				},
				{
					"promotion": 4,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 2e4
						},
						{
							"id": "110172",
							"num": 5
						},
						{
							"id": "113002",
							"num": 4
						}
					]
				},
				{
					"promotion": 5,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 45e3
						},
						{
							"id": "110173",
							"num": 3
						},
						{
							"id": "113003",
							"num": 3
						}
					]
				},
				{
					"promotion": 6,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 16e4
						},
						{
							"id": "110173",
							"num": 8
						},
						{
							"id": "113003",
							"num": 4
						}
					]
				}
			],
			"icon": "icon/skill/1217_basic_atk.png"
		},
		"1217002": {
			"id": "1217002",
			"name": "",
			"max_level": 10,
			"desc": "",
			"params": [],
			"anchor": "Point02",
			"pre_points": [],
			"level_up_skills": [{
				"id": "121702",
				"num": 1
			}],
			"levels": [
				{
					"promotion": 0,
					"level": 0,
					"properties": [],
					"materials": []
				},
				{
					"promotion": 1,
					"level": 0,
					"properties": [],
					"materials": [{
						"id": "2",
						"num": 2500
					}, {
						"id": "113001",
						"num": 3
					}]
				},
				{
					"promotion": 2,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 5e3
						},
						{
							"id": "110171",
							"num": 3
						},
						{
							"id": "113001",
							"num": 6
						}
					]
				},
				{
					"promotion": 3,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 1e4
						},
						{
							"id": "110172",
							"num": 3
						},
						{
							"id": "113002",
							"num": 3
						}
					]
				},
				{
					"promotion": 4,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 2e4
						},
						{
							"id": "110172",
							"num": 5
						},
						{
							"id": "113002",
							"num": 4
						}
					]
				},
				{
					"promotion": 4,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 3e4
						},
						{
							"id": "110172",
							"num": 7
						},
						{
							"id": "113002",
							"num": 6
						}
					]
				},
				{
					"promotion": 5,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 45e3
						},
						{
							"id": "110173",
							"num": 3
						},
						{
							"id": "113003",
							"num": 3
						}
					]
				},
				{
					"promotion": 5,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 8e4
						},
						{
							"id": "110173",
							"num": 5
						},
						{
							"id": "110503",
							"num": 1
						},
						{
							"id": "113003",
							"num": 4
						}
					]
				},
				{
					"promotion": 6,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 16e4
						},
						{
							"id": "110173",
							"num": 8
						},
						{
							"id": "241",
							"num": 1
						},
						{
							"id": "110503",
							"num": 1
						}
					]
				},
				{
					"promotion": 6,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 3e5
						},
						{
							"id": "110173",
							"num": 14
						},
						{
							"id": "241",
							"num": 1
						},
						{
							"id": "110503",
							"num": 1
						}
					]
				}
			],
			"icon": "icon/skill/1217_skill.png"
		},
		"1217003": {
			"id": "1217003",
			"name": "",
			"max_level": 10,
			"desc": "",
			"params": [],
			"anchor": "Point03",
			"pre_points": [],
			"level_up_skills": [{
				"id": "121703",
				"num": 1
			}],
			"levels": [
				{
					"promotion": 0,
					"level": 0,
					"properties": [],
					"materials": []
				},
				{
					"promotion": 1,
					"level": 0,
					"properties": [],
					"materials": [{
						"id": "2",
						"num": 2500
					}, {
						"id": "113001",
						"num": 3
					}]
				},
				{
					"promotion": 2,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 5e3
						},
						{
							"id": "110171",
							"num": 3
						},
						{
							"id": "113001",
							"num": 6
						}
					]
				},
				{
					"promotion": 3,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 1e4
						},
						{
							"id": "110172",
							"num": 3
						},
						{
							"id": "113002",
							"num": 3
						}
					]
				},
				{
					"promotion": 4,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 2e4
						},
						{
							"id": "110172",
							"num": 5
						},
						{
							"id": "113002",
							"num": 4
						}
					]
				},
				{
					"promotion": 4,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 3e4
						},
						{
							"id": "110172",
							"num": 7
						},
						{
							"id": "113002",
							"num": 6
						}
					]
				},
				{
					"promotion": 5,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 45e3
						},
						{
							"id": "110173",
							"num": 3
						},
						{
							"id": "113003",
							"num": 3
						}
					]
				},
				{
					"promotion": 5,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 8e4
						},
						{
							"id": "110173",
							"num": 5
						},
						{
							"id": "110503",
							"num": 1
						},
						{
							"id": "113003",
							"num": 4
						}
					]
				},
				{
					"promotion": 6,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 16e4
						},
						{
							"id": "110173",
							"num": 8
						},
						{
							"id": "241",
							"num": 1
						},
						{
							"id": "110503",
							"num": 1
						}
					]
				},
				{
					"promotion": 6,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 3e5
						},
						{
							"id": "110173",
							"num": 14
						},
						{
							"id": "241",
							"num": 1
						},
						{
							"id": "110503",
							"num": 1
						}
					]
				}
			],
			"icon": "icon/skill/1217_ultimate.png"
		},
		"1217004": {
			"id": "1217004",
			"name": "",
			"max_level": 10,
			"desc": "",
			"params": [],
			"anchor": "Point04",
			"pre_points": [],
			"level_up_skills": [{
				"id": "121704",
				"num": 1
			}],
			"levels": [
				{
					"promotion": 0,
					"level": 0,
					"properties": [],
					"materials": []
				},
				{
					"promotion": 1,
					"level": 0,
					"properties": [],
					"materials": [{
						"id": "2",
						"num": 2500
					}, {
						"id": "113001",
						"num": 3
					}]
				},
				{
					"promotion": 2,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 5e3
						},
						{
							"id": "110171",
							"num": 3
						},
						{
							"id": "113001",
							"num": 6
						}
					]
				},
				{
					"promotion": 3,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 1e4
						},
						{
							"id": "110172",
							"num": 3
						},
						{
							"id": "113002",
							"num": 3
						}
					]
				},
				{
					"promotion": 4,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 2e4
						},
						{
							"id": "110172",
							"num": 5
						},
						{
							"id": "113002",
							"num": 4
						}
					]
				},
				{
					"promotion": 4,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 3e4
						},
						{
							"id": "110172",
							"num": 7
						},
						{
							"id": "113002",
							"num": 6
						}
					]
				},
				{
					"promotion": 5,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 45e3
						},
						{
							"id": "110173",
							"num": 3
						},
						{
							"id": "113003",
							"num": 3
						}
					]
				},
				{
					"promotion": 5,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 8e4
						},
						{
							"id": "110173",
							"num": 5
						},
						{
							"id": "110503",
							"num": 1
						},
						{
							"id": "113003",
							"num": 4
						}
					]
				},
				{
					"promotion": 6,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 16e4
						},
						{
							"id": "110173",
							"num": 8
						},
						{
							"id": "241",
							"num": 1
						},
						{
							"id": "110503",
							"num": 1
						}
					]
				},
				{
					"promotion": 6,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 3e5
						},
						{
							"id": "110173",
							"num": 14
						},
						{
							"id": "241",
							"num": 1
						},
						{
							"id": "110503",
							"num": 1
						}
					]
				}
			],
			"icon": "icon/skill/1217_talent.png"
		},
		"1217007": {
			"id": "1217007",
			"name": "",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point05",
			"pre_points": [],
			"level_up_skills": [{
				"id": "121707",
				"num": 1
			}],
			"levels": [{
				"promotion": 0,
				"level": 0,
				"properties": [],
				"materials": []
			}],
			"icon": "icon/skill/1217_technique.png"
		},
		"1217101": {
			"id": "1217101",
			"name": "不敢自专",
			"max_level": 1,
			"desc": "战斗开始时，藿藿获得【禳命】，持续#1[i]回合。",
			"params": [[1]],
			"anchor": "Point06",
			"pre_points": [],
			"level_up_skills": [],
			"levels": [{
				"promotion": 2,
				"level": 0,
				"properties": [],
				"materials": [
					{
						"id": "2",
						"num": 5e3
					},
					{
						"id": "110171",
						"num": 3
					},
					{
						"id": "110503",
						"num": 1
					}
				]
			}],
			"icon": "icon/skill/1217_skilltree1.png"
		},
		"1217102": {
			"id": "1217102",
			"name": "贞凶之命",
			"max_level": 1,
			"desc": "抵抗控制类负面状态的概率提高#1[i]%。",
			"params": [[.35]],
			"anchor": "Point07",
			"pre_points": [],
			"level_up_skills": [],
			"levels": [{
				"promotion": 4,
				"level": 0,
				"properties": [],
				"materials": [
					{
						"id": "2",
						"num": 2e4
					},
					{
						"id": "110172",
						"num": 5
					},
					{
						"id": "241",
						"num": 1
					},
					{
						"id": "110503",
						"num": 1
					}
				]
			}],
			"icon": "icon/skill/1217_skilltree2.png"
		},
		"1217103": {
			"id": "1217103",
			"name": "怯惧应激",
			"max_level": 1,
			"desc": "触发天赋为我方目标提供治疗时，藿藿恢复#1[i]点能量。",
			"params": [[1]],
			"anchor": "Point08",
			"pre_points": [],
			"level_up_skills": [],
			"levels": [{
				"promotion": 6,
				"level": 0,
				"properties": [],
				"materials": [
					{
						"id": "2",
						"num": 16e4
					},
					{
						"id": "110173",
						"num": 8
					},
					{
						"id": "241",
						"num": 1
					},
					{
						"id": "110503",
						"num": 1
					}
				]
			}],
			"icon": "icon/skill/1217_skilltree3.png"
		},
		"1217201": {
			"id": "1217201",
			"name": "生命强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point09",
			"pre_points": [],
			"level_up_skills": [],
			"levels": [{
				"promotion": 0,
				"level": 1,
				"properties": [{
					"type": "HPAddedRatio",
					"value": .04
				}],
				"materials": [{
					"id": "2",
					"num": 2500
				}, {
					"id": "113001",
					"num": 2
				}]
			}],
			"icon": "icon/property/IconMaxHP.png"
		},
		"1217202": {
			"id": "1217202",
			"name": "效果抵抗强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point10",
			"pre_points": ["1217101"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 2,
				"level": 0,
				"properties": [{
					"type": "StatusResistanceBase",
					"value": .04
				}],
				"materials": [
					{
						"id": "2",
						"num": 5e3
					},
					{
						"id": "110171",
						"num": 3
					},
					{
						"id": "113001",
						"num": 6
					}
				]
			}],
			"icon": "icon/property/IconStatusResistance.png"
		},
		"1217203": {
			"id": "1217203",
			"name": "生命强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point11",
			"pre_points": ["1217202"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 3,
				"level": 0,
				"properties": [{
					"type": "HPAddedRatio",
					"value": .04
				}],
				"materials": [
					{
						"id": "2",
						"num": 1e4
					},
					{
						"id": "110172",
						"num": 3
					},
					{
						"id": "113002",
						"num": 3
					}
				]
			}],
			"icon": "icon/property/IconMaxHP.png"
		},
		"1217204": {
			"id": "1217204",
			"name": "速度强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point12",
			"pre_points": ["1217203"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 3,
				"level": 0,
				"properties": [{
					"type": "SpeedDelta",
					"value": 2
				}],
				"materials": [
					{
						"id": "2",
						"num": 1e4
					},
					{
						"id": "110172",
						"num": 3
					},
					{
						"id": "113002",
						"num": 3
					}
				]
			}],
			"icon": "icon/property/IconSpeed.png"
		},
		"1217205": {
			"id": "1217205",
			"name": "生命强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point13",
			"pre_points": ["1217102"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 4,
				"level": 0,
				"properties": [{
					"type": "HPAddedRatio",
					"value": .06
				}],
				"materials": [
					{
						"id": "2",
						"num": 2e4
					},
					{
						"id": "110172",
						"num": 5
					},
					{
						"id": "113002",
						"num": 4
					}
				]
			}],
			"icon": "icon/property/IconMaxHP.png"
		},
		"1217206": {
			"id": "1217206",
			"name": "效果抵抗强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point14",
			"pre_points": ["1217205"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 5,
				"level": 0,
				"properties": [{
					"type": "StatusResistanceBase",
					"value": .06
				}],
				"materials": [
					{
						"id": "2",
						"num": 45e3
					},
					{
						"id": "110173",
						"num": 3
					},
					{
						"id": "113003",
						"num": 3
					}
				]
			}],
			"icon": "icon/property/IconStatusResistance.png"
		},
		"1217207": {
			"id": "1217207",
			"name": "生命强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point15",
			"pre_points": ["1217206"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 5,
				"level": 0,
				"properties": [{
					"type": "HPAddedRatio",
					"value": .06
				}],
				"materials": [
					{
						"id": "2",
						"num": 45e3
					},
					{
						"id": "110173",
						"num": 3
					},
					{
						"id": "113003",
						"num": 3
					}
				]
			}],
			"icon": "icon/property/IconMaxHP.png"
		},
		"1217208": {
			"id": "1217208",
			"name": "速度强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point16",
			"pre_points": ["1217103"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 6,
				"level": 0,
				"properties": [{
					"type": "SpeedDelta",
					"value": 3
				}],
				"materials": [
					{
						"id": "2",
						"num": 16e4
					},
					{
						"id": "110173",
						"num": 8
					},
					{
						"id": "113003",
						"num": 8
					}
				]
			}],
			"icon": "icon/property/IconSpeed.png"
		},
		"1217209": {
			"id": "1217209",
			"name": "效果抵抗强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point17",
			"pre_points": ["1217103"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 0,
				"level": 75,
				"properties": [{
					"type": "StatusResistanceBase",
					"value": .08
				}],
				"materials": [
					{
						"id": "2",
						"num": 16e4
					},
					{
						"id": "110173",
						"num": 8
					},
					{
						"id": "113003",
						"num": 8
					}
				]
			}],
			"icon": "icon/property/IconStatusResistance.png"
		},
		"1217210": {
			"id": "1217210",
			"name": "生命强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point18",
			"pre_points": [],
			"level_up_skills": [],
			"levels": [{
				"promotion": 0,
				"level": 80,
				"properties": [{
					"type": "HPAddedRatio",
					"value": .08
				}],
				"materials": [
					{
						"id": "2",
						"num": 16e4
					},
					{
						"id": "110173",
						"num": 8
					},
					{
						"id": "113003",
						"num": 8
					}
				]
			}],
			"icon": "icon/property/IconMaxHP.png"
		}
	},
	materials: [
		[{
			"id": "2",
			"num": 4e3
		}, {
			"id": "113001",
			"num": 5
		}],
		[{
			"id": "2",
			"num": 8e3
		}, {
			"id": "113001",
			"num": 10
		}],
		[
			{
				"id": "2",
				"num": 16e3
			},
			{
				"id": "113002",
				"num": 6
			},
			{
				"id": "110415",
				"num": 3
			}
		],
		[
			{
				"id": "2",
				"num": 4e4
			},
			{
				"id": "113002",
				"num": 9
			},
			{
				"id": "110415",
				"num": 7
			}
		],
		[
			{
				"id": "2",
				"num": 8e4
			},
			{
				"id": "113003",
				"num": 6
			},
			{
				"id": "110415",
				"num": 20
			}
		],
		[
			{
				"id": "2",
				"num": 16e4
			},
			{
				"id": "113003",
				"num": 9
			},
			{
				"id": "110415",
				"num": 35
			}
		],
		[]
	],
	values: [
		{
			"hp": {
				"base": 184.8,
				"step": 9.24
			},
			"atk": {
				"base": 81.84,
				"step": 4.092
			},
			"def": {
				"base": 69.3,
				"step": 3.465
			},
			"spd": {
				"base": 98,
				"step": 0
			},
			"taunt": {
				"base": 100,
				"step": 0
			},
			"crit_rate": {
				"base": .05,
				"step": 0
			},
			"crit_dmg": {
				"base": .5,
				"step": 0
			}
		},
		{
			"hp": {
				"base": 258.72,
				"step": 9.24
			},
			"atk": {
				"base": 114.576,
				"step": 4.092
			},
			"def": {
				"base": 97.02,
				"step": 3.465
			},
			"spd": {
				"base": 98,
				"step": 0
			},
			"taunt": {
				"base": 100,
				"step": 0
			},
			"crit_rate": {
				"base": .05,
				"step": 0
			},
			"crit_dmg": {
				"base": .5,
				"step": 0
			}
		},
		{
			"hp": {
				"base": 332.64,
				"step": 9.24
			},
			"atk": {
				"base": 147.312,
				"step": 4.092
			},
			"def": {
				"base": 124.74,
				"step": 3.465
			},
			"spd": {
				"base": 98,
				"step": 0
			},
			"taunt": {
				"base": 100,
				"step": 0
			},
			"crit_rate": {
				"base": .05,
				"step": 0
			},
			"crit_dmg": {
				"base": .5,
				"step": 0
			}
		},
		{
			"hp": {
				"base": 406.56,
				"step": 9.24
			},
			"atk": {
				"base": 180.048,
				"step": 4.092
			},
			"def": {
				"base": 152.46,
				"step": 3.465
			},
			"spd": {
				"base": 98,
				"step": 0
			},
			"taunt": {
				"base": 100,
				"step": 0
			},
			"crit_rate": {
				"base": .05,
				"step": 0
			},
			"crit_dmg": {
				"base": .5,
				"step": 0
			}
		},
		{
			"hp": {
				"base": 480.48,
				"step": 9.24
			},
			"atk": {
				"base": 212.784,
				"step": 4.092
			},
			"def": {
				"base": 180.18,
				"step": 3.465
			},
			"spd": {
				"base": 98,
				"step": 0
			},
			"taunt": {
				"base": 100,
				"step": 0
			},
			"crit_rate": {
				"base": .05,
				"step": 0
			},
			"crit_dmg": {
				"base": .5,
				"step": 0
			}
		},
		{
			"hp": {
				"base": 554.4,
				"step": 9.24
			},
			"atk": {
				"base": 245.52,
				"step": 4.092
			},
			"def": {
				"base": 207.9,
				"step": 3.465
			},
			"spd": {
				"base": 98,
				"step": 0
			},
			"taunt": {
				"base": 100,
				"step": 0
			},
			"crit_rate": {
				"base": .05,
				"step": 0
			},
			"crit_dmg": {
				"base": .5,
				"step": 0
			}
		},
		{
			"hp": {
				"base": 628.32,
				"step": 9.24
			},
			"atk": {
				"base": 278.256,
				"step": 4.092
			},
			"def": {
				"base": 235.62,
				"step": 3.465
			},
			"spd": {
				"base": 98,
				"step": 0
			},
			"taunt": {
				"base": 100,
				"step": 0
			},
			"crit_rate": {
				"base": .05,
				"step": 0
			},
			"crit_dmg": {
				"base": .5,
				"step": 0
			}
		}
	],
	portrait: "image/character_portrait/1217.png"
};

export { data_default as default };