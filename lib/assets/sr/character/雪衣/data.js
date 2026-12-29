// src/assets/sr/character/雪衣/data.json
var data_default = {
	id: "1214",
	name: "雪衣",
	rarity: 4,
	element: "量子",
	path: "毁灭",
	isTopImg: 10,
	jpcv: "河瀬茉希",
	cncv: "溯浔",
	sp: 120,
	affiliation: "仙舟「罗浮」",
	factions: "仙舟联盟",
	baseAttr: {
		"atk": 599.76,
		"hp": 1058.4,
		"def": 396.9,
		"speed": 103,
		"cpct": 5,
		"cdmg": 50,
		"aggro": 125
	},
	growAttr: {
		"damage": [
			3.2,
			3.2,
			4.8,
			4.8,
			6.4
		],
		"break": [
			5.3,
			8,
			10.7
		],
		"hp": [4, 6]
	},
	skills: [
		"121401",
		"121402",
		"121403",
		"121404",
		"121406",
		"121407"
	],
	eidolons: [
		{
			"id": "121401",
			"name": "缚心魔",
			"effect": "天赋的追加攻击造成的伤害提高40%。",
			"icon": "icon/skill/1214_rank1.png"
		},
		{
			"id": "121402",
			"name": "破五尘",
			"effect": "天赋的追加攻击无视弱点属性削减敌方的韧性，同时为自身恢复等同于雪衣5%生命上限的生命值。击破弱点时，触发量子属性的弱点击破效果。",
			"icon": "icon/skill/1214_rank2.png"
		},
		{
			"id": "121403",
			"name": "止苦谛",
			"effect": "战技等级+2，最多不超过15级；普攻等级+1，最多不超过10级。",
			"icon": "icon/skill/1214_skill.png"
		},
		{
			"id": "121404",
			"name": "断业根",
			"effect": "施放终结技时，击破特攻提高40%，持续2回合。",
			"icon": "icon/skill/1214_rank4.png"
		},
		{
			"id": "121405",
			"name": "勾灵神",
			"effect": "终结技等级+2，最多不超过15级；天赋等级+2，最多不超过15级。",
			"icon": "icon/skill/1214_ultimate.png"
		},
		{
			"id": "121406",
			"name": "司死生",
			"effect": "【恶报】的层数上限降低至6层。",
			"icon": "icon/skill/1214_rank6.png"
		}
	],
	skillsData: {
		"121401": {
			"id": "121401",
			"name": "破魔锥",
			"max_level": 9,
			"element": "Quantum",
			"type": "Normal",
			"type_text": "普攻",
			"effect": "SingleAttack",
			"effect_text": "单攻",
			"simple_desc": "对敌方单体造成少量量子属性伤害。",
			"desc": "对指定敌方单体造成等同于雪衣<span class=\"textColor\">50%/60%/70%/80%/90%/100%/110%/120%/130%</span>攻击力的量子属性伤害。",
			"params": [
				[.5],
				[.6],
				[.7],
				[.8],
				[.9],
				[1],
				[1.1],
				[1.2],
				[1.3]
			],
			"icon": "icon/skill/1214_basic_atk.png"
		},
		"121402": {
			"id": "121402",
			"name": "摄伏诸恶",
			"max_level": 15,
			"element": "Quantum",
			"type": "BPSkill",
			"type_text": "战技",
			"effect": "Blast",
			"effect_text": "扩散",
			"simple_desc": "对敌方单体造成量子属性伤害，对相邻目标造成少量量子属性伤害。",
			"desc": "对指定敌方单体造成等同于雪衣<span class=\"textColor\">70%/77%/84%/91%/98%/105%/113%/122%/131%/140%/147%/154%/161%/168%/175%</span>攻击力的量子属性伤害，同时对其相邻目标造成等同于雪衣<span class=\"textColor\">35%/38%/42%/45%/49%/52%/56%/61%/65%/70%/73%/77%/80%/84%/87%</span>攻击力的量子属性伤害。",
			"params": [
				[.7, .35],
				[.77, .385],
				[.84, .42],
				[.91, .455],
				[.98, .49],
				[1.05, .525],
				[1.1375, .5688],
				[1.225, .6125],
				[1.3125, .6563],
				[1.4, .7],
				[1.47, .735],
				[1.54, .77],
				[1.61, .805],
				[1.68, .84],
				[1.75, .875]
			],
			"icon": "icon/skill/1214_skill.png"
		},
		"121403": {
			"id": "121403",
			"name": "天罚贯身",
			"max_level": 15,
			"element": "Quantum",
			"type": "Ultra",
			"type_text": "终结技",
			"effect": "SingleAttack",
			"effect_text": "单攻",
			"simple_desc": "对敌方单体造成大量量子属性伤害，本次攻击无视弱点属性削减敌方单体的韧性，削减的韧性越多造成的伤害越高。",
			"desc": "对指定敌方单体造成等同于雪衣<span class=\"textColor\">150%/160%/170%/180%/190%/2%/212%/225%/237%/250%/260%/270%/280%/290%/3%</span>攻击力的量子属性伤害，本次攻击无视弱点属性削减敌方单体的韧性。击破弱点时，触发量子属性的弱点击破效果。\n在本次攻击中，削减的韧性越多，造成的伤害越高，最多提高<span class=\"textColor\">36%/38%/40%/43%/45%/48%/51%/54%/56%/60%/62%/64%/67%/69%/72%</span>。",
			"params": [
				[
					1.5,
					.09,
					.36
				],
				[
					1.6,
					.096,
					.384
				],
				[
					1.7,
					.102,
					.408
				],
				[
					1.8,
					.108,
					.432
				],
				[
					1.9,
					.114,
					.456
				],
				[
					2,
					.12,
					.48
				],
				[
					2.125,
					.1275,
					.51
				],
				[
					2.25,
					.135,
					.54
				],
				[
					2.375,
					.1425,
					.57
				],
				[
					2.5,
					.15,
					.6
				],
				[
					2.6,
					.156,
					.624
				],
				[
					2.7,
					.162,
					.648
				],
				[
					2.8,
					.168,
					.672
				],
				[
					2.9,
					.174,
					.696
				],
				[
					3,
					.18,
					.72
				]
			],
			"icon": "icon/skill/1214_ultimate.png"
		},
		"121404": {
			"id": "121404",
			"name": "十王圣断，业报恒常",
			"max_level": 15,
			"element": "Quantum",
			"type": "Talent",
			"type_text": "天赋",
			"effect": "Bounce",
			"effect_text": "弹射",
			"simple_desc": "雪衣施放攻击时或雪衣的队友施放攻击后削减敌方韧性，雪衣会叠加【恶报】。当【恶报】叠加至上限时，立即发动追加攻击，对敌方单体造成少量量子属性伤害，共弹射3次，并消耗全部【恶报】。",
			"desc": "雪衣施放攻击削减敌方韧性时，会叠加【恶报】层数，削减的韧性越多叠加【恶报】层数越多，可以叠加<span class=\"textColor\">8</span>层。\n当雪衣的队友施放攻击削减敌方韧性后，雪衣叠加<span class=\"textColor\">1</span>层【恶报】。\n当【恶报】叠加至上限时消耗当前所有【恶报】，立即对敌方目标发动追加攻击，造成3次伤害，每次伤害对敌方随机单体造成等同于雪衣<span class=\"textColor\">45%/49%/54%/58%/63%/67%/73%/78%/84%/90%/94%/99%/103%/108%/112%</span>攻击力的量子属性伤害。本次追加攻击无法叠加【恶报】。",
			"params": [
				[
					8,
					.45,
					1
				],
				[
					8,
					.495,
					1
				],
				[
					8,
					.54,
					1
				],
				[
					8,
					.585,
					1
				],
				[
					8,
					.63,
					1
				],
				[
					8,
					.675,
					1
				],
				[
					8,
					.7313,
					1
				],
				[
					8,
					.7875,
					1
				],
				[
					8,
					.8438,
					1
				],
				[
					8,
					.9,
					1
				],
				[
					8,
					.945,
					1
				],
				[
					8,
					.99,
					1
				],
				[
					8,
					1.035,
					1
				],
				[
					8,
					1.08,
					1
				],
				[
					8,
					1.125,
					1
				]
			],
			"icon": "icon/skill/1214_talent.png",
			"AttributeBuff": [
				"额外能力·伺观中枢：雪衣会累计溢出的【恶报】层数，最多累计6层。雪衣触发天赋后，获得相应溢出层数的【恶报】。",
				"属性加成·伤害强化•量子：量子属性伤害提高4.8%。",
				"属性加成·生命强化：生命值上限提高8%。",
				"属性加成·击破强化：击破特攻提高10.7%。"
			]
		},
		"121406": {
			"id": "121406",
			"name": "攻击",
			"max_level": 1,
			"element": "Quantum",
			"type": "MazeNormal",
			"type_text": "dev_连携",
			"effect": "MazeAttack",
			"effect_text": "",
			"simple_desc": "",
			"desc": "攻击敌人，进入战斗后削弱敌方目标对应属性韧性。",
			"params": [],
			"icon": "icon/skill/1214_basic_atk.png"
		},
		"121407": {
			"id": "121407",
			"name": "斩立决",
			"max_level": 1,
			"element": "Quantum",
			"type": "Maze",
			"type_text": "秘技",
			"effect": "MazeAttack",
			"effect_text": "",
			"simple_desc": "攻击敌人，进战后对敌方全体造成少量量子属性伤害。",
			"desc": "立即攻击敌人，进入战斗后对敌方全体造成等同于雪衣<span class=\"textColor\">80%</span>攻击力的量子属性伤害。",
			"params": [[.8]],
			"icon": "icon/skill/1214_technique.png",
			"AttributeBuff": [
				"额外能力·预兆机杼：使自身造成的伤害提高，提高数值等同于击破特攻的100%，最多使造成的伤害提高240%。",
				"属性加成·生命强化：生命值上限提高4%。",
				"属性加成·击破强化：击破特攻提高5.3%。",
				"属性加成·伤害强化•量子：量子属性伤害提高3.2%。",
				"额外能力·摧锋轴承：如果敌方目标当前韧性大于等于其自身韧性上限的50%，施放终结技时造成的伤害提高10%。",
				"属性加成·击破强化：击破特攻提高8%。",
				"属性加成·生命强化：生命值上限提高6%。",
				"属性加成·击破强化：击破特攻提高8%。"
			]
		}
	},
	skill_tree: {
		"1214001": {
			"id": "1214001",
			"name": "",
			"max_level": 6,
			"desc": "",
			"params": [],
			"anchor": "Point01",
			"pre_points": [],
			"level_up_skills": [{
				"id": "121401",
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
							"num": 4e3
						},
						{
							"id": "110111",
							"num": 2
						},
						{
							"id": "111001",
							"num": 4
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
							"num": 8e3
						},
						{
							"id": "110112",
							"num": 2
						},
						{
							"id": "111002",
							"num": 2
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
							"num": 16e3
						},
						{
							"id": "110112",
							"num": 4
						},
						{
							"id": "111002",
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
							"num": 36e3
						},
						{
							"id": "110113",
							"num": 2
						},
						{
							"id": "111003",
							"num": 2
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
							"num": 128e3
						},
						{
							"id": "110113",
							"num": 6
						},
						{
							"id": "111003",
							"num": 3
						}
					]
				}
			],
			"icon": "icon/skill/1214_basic_atk.png"
		},
		"1214002": {
			"id": "1214002",
			"name": "",
			"max_level": 10,
			"desc": "",
			"params": [],
			"anchor": "Point02",
			"pre_points": [],
			"level_up_skills": [{
				"id": "121402",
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
						"num": 2e3
					}, {
						"id": "111001",
						"num": 2
					}]
				},
				{
					"promotion": 2,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 4e3
						},
						{
							"id": "110111",
							"num": 2
						},
						{
							"id": "111001",
							"num": 4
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
							"num": 8e3
						},
						{
							"id": "110112",
							"num": 2
						},
						{
							"id": "111002",
							"num": 2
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
							"num": 16e3
						},
						{
							"id": "110112",
							"num": 4
						},
						{
							"id": "111002",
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
							"num": 24e3
						},
						{
							"id": "110112",
							"num": 6
						},
						{
							"id": "111002",
							"num": 5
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
							"num": 36e3
						},
						{
							"id": "110113",
							"num": 2
						},
						{
							"id": "111003",
							"num": 2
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
							"num": 64e3
						},
						{
							"id": "110113",
							"num": 4
						},
						{
							"id": "110504",
							"num": 1
						},
						{
							"id": "111003",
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
							"num": 128e3
						},
						{
							"id": "110113",
							"num": 6
						},
						{
							"id": "110504",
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
							"num": 24e4
						},
						{
							"id": "110113",
							"num": 11
						},
						{
							"id": "241",
							"num": 1
						},
						{
							"id": "110504",
							"num": 1
						}
					]
				}
			],
			"icon": "icon/skill/1214_skill.png"
		},
		"1214003": {
			"id": "1214003",
			"name": "",
			"max_level": 10,
			"desc": "",
			"params": [],
			"anchor": "Point03",
			"pre_points": [],
			"level_up_skills": [{
				"id": "121403",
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
						"num": 2e3
					}, {
						"id": "111001",
						"num": 2
					}]
				},
				{
					"promotion": 2,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 4e3
						},
						{
							"id": "110111",
							"num": 2
						},
						{
							"id": "111001",
							"num": 4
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
							"num": 8e3
						},
						{
							"id": "110112",
							"num": 2
						},
						{
							"id": "111002",
							"num": 2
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
							"num": 16e3
						},
						{
							"id": "110112",
							"num": 4
						},
						{
							"id": "111002",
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
							"num": 24e3
						},
						{
							"id": "110112",
							"num": 6
						},
						{
							"id": "111002",
							"num": 5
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
							"num": 36e3
						},
						{
							"id": "110113",
							"num": 2
						},
						{
							"id": "111003",
							"num": 2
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
							"num": 64e3
						},
						{
							"id": "110113",
							"num": 4
						},
						{
							"id": "110504",
							"num": 1
						},
						{
							"id": "111003",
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
							"num": 128e3
						},
						{
							"id": "110113",
							"num": 6
						},
						{
							"id": "110504",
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
							"num": 24e4
						},
						{
							"id": "110113",
							"num": 11
						},
						{
							"id": "241",
							"num": 1
						},
						{
							"id": "110504",
							"num": 1
						}
					]
				}
			],
			"icon": "icon/skill/1214_ultimate.png"
		},
		"1214004": {
			"id": "1214004",
			"name": "",
			"max_level": 10,
			"desc": "",
			"params": [],
			"anchor": "Point04",
			"pre_points": [],
			"level_up_skills": [{
				"id": "121404",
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
						"num": 2e3
					}, {
						"id": "111001",
						"num": 2
					}]
				},
				{
					"promotion": 2,
					"level": 0,
					"properties": [],
					"materials": [
						{
							"id": "2",
							"num": 4e3
						},
						{
							"id": "110111",
							"num": 2
						},
						{
							"id": "111001",
							"num": 4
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
							"num": 8e3
						},
						{
							"id": "110112",
							"num": 2
						},
						{
							"id": "111002",
							"num": 2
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
							"num": 16e3
						},
						{
							"id": "110112",
							"num": 4
						},
						{
							"id": "111002",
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
							"num": 24e3
						},
						{
							"id": "110112",
							"num": 6
						},
						{
							"id": "111002",
							"num": 5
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
							"num": 36e3
						},
						{
							"id": "110113",
							"num": 2
						},
						{
							"id": "111003",
							"num": 2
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
							"num": 64e3
						},
						{
							"id": "110113",
							"num": 4
						},
						{
							"id": "110504",
							"num": 1
						},
						{
							"id": "111003",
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
							"num": 128e3
						},
						{
							"id": "110113",
							"num": 6
						},
						{
							"id": "110504",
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
							"num": 24e4
						},
						{
							"id": "110113",
							"num": 11
						},
						{
							"id": "241",
							"num": 1
						},
						{
							"id": "110504",
							"num": 1
						}
					]
				}
			],
			"icon": "icon/skill/1214_talent.png"
		},
		"1214007": {
			"id": "1214007",
			"name": "",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point05",
			"pre_points": [],
			"level_up_skills": [{
				"id": "121407",
				"num": 1
			}],
			"levels": [{
				"promotion": 0,
				"level": 0,
				"properties": [],
				"materials": []
			}],
			"icon": "icon/skill/1214_technique.png"
		},
		"1214101": {
			"id": "1214101",
			"name": "预兆机杼",
			"max_level": 1,
			"desc": "使自身造成的伤害提高，提高数值等同于击破特攻的#1[i]%，最多使造成的伤害提高#2[i]%。",
			"params": [[1, 2.4]],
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
						"num": 4e3
					},
					{
						"id": "110111",
						"num": 2
					},
					{
						"id": "110504",
						"num": 1
					}
				]
			}],
			"icon": "icon/skill/1214_skilltree1.png"
		},
		"1214102": {
			"id": "1214102",
			"name": "摧锋轴承",
			"max_level": 1,
			"desc": "如果敌方目标当前韧性大于等于其自身韧性上限的#1[i]%，施放终结技时造成的伤害提高#2[i]%。",
			"params": [[.5, .1]],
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
						"num": 16e3
					},
					{
						"id": "110112",
						"num": 4
					},
					{
						"id": "241",
						"num": 1
					},
					{
						"id": "110504",
						"num": 1
					}
				]
			}],
			"icon": "icon/skill/1214_skilltree2.png"
		},
		"1214103": {
			"id": "1214103",
			"name": "伺观中枢",
			"max_level": 1,
			"desc": "雪衣会累计溢出的【恶报】层数，最多累计#1[i]层。雪衣触发天赋后，获得相应溢出层数的【恶报】。",
			"params": [[6]],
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
						"num": 128e3
					},
					{
						"id": "110113",
						"num": 6
					},
					{
						"id": "241",
						"num": 1
					},
					{
						"id": "110504",
						"num": 1
					}
				]
			}],
			"icon": "icon/skill/1214_skilltree3.png"
		},
		"1214201": {
			"id": "1214201",
			"name": "击破强化",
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
					"type": "BreakDamageAddedRatioBase",
					"value": .053
				}],
				"materials": [{
					"id": "2",
					"num": 2e3
				}, {
					"id": "111001",
					"num": 2
				}]
			}],
			"icon": "icon/property/IconBreakUp.png"
		},
		"1214202": {
			"id": "1214202",
			"name": "生命强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point10",
			"pre_points": ["1214101"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 2,
				"level": 0,
				"properties": [{
					"type": "HPAddedRatio",
					"value": .04
				}],
				"materials": [
					{
						"id": "2",
						"num": 4e3
					},
					{
						"id": "110111",
						"num": 2
					},
					{
						"id": "111001",
						"num": 4
					}
				]
			}],
			"icon": "icon/property/IconMaxHP.png"
		},
		"1214203": {
			"id": "1214203",
			"name": "击破强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point11",
			"pre_points": ["1214202"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 3,
				"level": 0,
				"properties": [{
					"type": "BreakDamageAddedRatioBase",
					"value": .053
				}],
				"materials": [
					{
						"id": "2",
						"num": 8e3
					},
					{
						"id": "110112",
						"num": 2
					},
					{
						"id": "111002",
						"num": 2
					}
				]
			}],
			"icon": "icon/property/IconBreakUp.png"
		},
		"1214204": {
			"id": "1214204",
			"name": "伤害强化•量子",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point12",
			"pre_points": ["1214203"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 3,
				"level": 0,
				"properties": [{
					"type": "QuantumAddedRatio",
					"value": .032
				}],
				"materials": [
					{
						"id": "2",
						"num": 8e3
					},
					{
						"id": "110112",
						"num": 2
					},
					{
						"id": "111002",
						"num": 2
					}
				]
			}],
			"icon": "icon/property/IconQuantumAddedRatio.png"
		},
		"1214205": {
			"id": "1214205",
			"name": "击破强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point13",
			"pre_points": ["1214102"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 4,
				"level": 0,
				"properties": [{
					"type": "BreakDamageAddedRatioBase",
					"value": .08
				}],
				"materials": [
					{
						"id": "2",
						"num": 16e3
					},
					{
						"id": "110112",
						"num": 4
					},
					{
						"id": "111002",
						"num": 3
					}
				]
			}],
			"icon": "icon/property/IconBreakUp.png"
		},
		"1214206": {
			"id": "1214206",
			"name": "生命强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point14",
			"pre_points": ["1214205"],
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
						"num": 36e3
					},
					{
						"id": "110113",
						"num": 2
					},
					{
						"id": "111003",
						"num": 2
					}
				]
			}],
			"icon": "icon/property/IconMaxHP.png"
		},
		"1214207": {
			"id": "1214207",
			"name": "击破强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point15",
			"pre_points": ["1214206"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 5,
				"level": 0,
				"properties": [{
					"type": "BreakDamageAddedRatioBase",
					"value": .08
				}],
				"materials": [
					{
						"id": "2",
						"num": 36e3
					},
					{
						"id": "110113",
						"num": 2
					},
					{
						"id": "111003",
						"num": 2
					}
				]
			}],
			"icon": "icon/property/IconBreakUp.png"
		},
		"1214208": {
			"id": "1214208",
			"name": "伤害强化•量子",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point16",
			"pre_points": ["1214103"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 6,
				"level": 0,
				"properties": [{
					"type": "QuantumAddedRatio",
					"value": .048
				}],
				"materials": [
					{
						"id": "2",
						"num": 128e3
					},
					{
						"id": "110113",
						"num": 6
					},
					{
						"id": "111003",
						"num": 6
					}
				]
			}],
			"icon": "icon/property/IconQuantumAddedRatio.png"
		},
		"1214209": {
			"id": "1214209",
			"name": "生命强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point17",
			"pre_points": ["1214208"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 0,
				"level": 75,
				"properties": [{
					"type": "HPAddedRatio",
					"value": .08
				}],
				"materials": [
					{
						"id": "2",
						"num": 128e3
					},
					{
						"id": "110113",
						"num": 6
					},
					{
						"id": "111003",
						"num": 6
					}
				]
			}],
			"icon": "icon/property/IconMaxHP.png"
		},
		"1214210": {
			"id": "1214210",
			"name": "击破强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point18",
			"pre_points": ["1214208"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 0,
				"level": 80,
				"properties": [{
					"type": "BreakDamageAddedRatioBase",
					"value": .107
				}],
				"materials": [
					{
						"id": "2",
						"num": 128e3
					},
					{
						"id": "110113",
						"num": 6
					},
					{
						"id": "111003",
						"num": 6
					}
				]
			}],
			"icon": "icon/property/IconBreakUp.png"
		}
	},
	materials: [
		[{
			"id": "2",
			"num": 3200
		}, {
			"id": "111001",
			"num": 4
		}],
		[{
			"id": "2",
			"num": 6400
		}, {
			"id": "111001",
			"num": 8
		}],
		[
			{
				"id": "2",
				"num": 12800
			},
			{
				"id": "111002",
				"num": 5
			},
			{
				"id": "110416",
				"num": 2
			}
		],
		[
			{
				"id": "2",
				"num": 32e3
			},
			{
				"id": "111002",
				"num": 8
			},
			{
				"id": "110416",
				"num": 5
			}
		],
		[
			{
				"id": "2",
				"num": 64e3
			},
			{
				"id": "111003",
				"num": 5
			},
			{
				"id": "110416",
				"num": 15
			}
		],
		[
			{
				"id": "2",
				"num": 128e3
			},
			{
				"id": "111003",
				"num": 7
			},
			{
				"id": "110416",
				"num": 28
			}
		],
		[]
	],
	values: [
		{
			"hp": {
				"base": 144,
				"step": 7.2
			},
			"atk": {
				"base": 81.6,
				"step": 4.08
			},
			"def": {
				"base": 54,
				"step": 2.7
			},
			"spd": {
				"base": 103,
				"step": 0
			},
			"taunt": {
				"base": 125,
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
				"base": 201.6,
				"step": 7.2
			},
			"atk": {
				"base": 114.24,
				"step": 4.08
			},
			"def": {
				"base": 75.6,
				"step": 2.7
			},
			"spd": {
				"base": 103,
				"step": 0
			},
			"taunt": {
				"base": 125,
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
				"base": 259.2,
				"step": 7.2
			},
			"atk": {
				"base": 146.88,
				"step": 4.08
			},
			"def": {
				"base": 97.2,
				"step": 2.7
			},
			"spd": {
				"base": 103,
				"step": 0
			},
			"taunt": {
				"base": 125,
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
				"base": 316.8,
				"step": 7.2
			},
			"atk": {
				"base": 179.52,
				"step": 4.08
			},
			"def": {
				"base": 118.8,
				"step": 2.7
			},
			"spd": {
				"base": 103,
				"step": 0
			},
			"taunt": {
				"base": 125,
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
				"base": 374.4,
				"step": 7.2
			},
			"atk": {
				"base": 212.16,
				"step": 4.08
			},
			"def": {
				"base": 140.4,
				"step": 2.7
			},
			"spd": {
				"base": 103,
				"step": 0
			},
			"taunt": {
				"base": 125,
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
				"base": 432,
				"step": 7.2
			},
			"atk": {
				"base": 244.8,
				"step": 4.08
			},
			"def": {
				"base": 162,
				"step": 2.7
			},
			"spd": {
				"base": 103,
				"step": 0
			},
			"taunt": {
				"base": 125,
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
				"base": 489.6,
				"step": 7.2
			},
			"atk": {
				"base": 277.44,
				"step": 4.08
			},
			"def": {
				"base": 183.6,
				"step": 2.7
			},
			"spd": {
				"base": 103,
				"step": 0
			},
			"taunt": {
				"base": 125,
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
	portrait: "image/character_portrait/1214.png"
};

export { data_default as default };