// src/assets/sr/character/爻光/data.json
var data_default = {
	id: "1502",
	name: "爻光",
	rarity: 5,
	element: "物理",
	path: "欢愉",
	jpcv: "花澤 香菜",
	cncv: "秦紫翼",
	allegiance: "仙舟「玉阙」",
	sp: 180,
	affiliation: "仙舟「玉阙」",
	factions: "/",
	baseAttr: {
		"atk": 465.696,
		"hp": 1241.8560000000002,
		"def": 654.885,
		"speed": 101,
		"cpct": 5,
		"cdmg": 50,
		"aggro": 100
	},
	growAttr: {
		"cpct": [
			2.7,
			2.7,
			4,
			4,
			5.3
		],
		"speed": [
			2,
			3,
			4
		],
		"pleasure": [4, 6]
	},
	desc: "神秘，大胆，激进，求变之举令人瞠目结舌。以巡猎之「眼」遍观吉凶，明知天意难违，「戎韬将军」仍旧孤身涉险。这一支下下签，如何能够改运换天？",
	skills: [
		"150201",
		"150202",
		"150203",
		"150204",
		"150206",
		"150207",
		"150220"
	],
	eidolons: [
		{
			"id": "150201",
			"name": "何处落玉，盈盈笑语",
			"effect": "终结技触发的阿哈的额外回合固定计入笑点数提高至40个。我方全体目标造成欢愉伤害时无视目标20%防御力。",
			"icon": "icon/skill/1502_rank1.png"
		},
		{
			"id": "150202",
			"name": "飞箭无目，青翎为瞳",
			"effect": "结界持续期间，我方全体目标速度提高12%，欢愉度额外提高16%。",
			"icon": "icon/skill/1502_rank2.png"
		},
		{
			"id": "150203",
			"name": "十方世界，光映符中",
			"effect": "战技等级+2，最多不超过15级；普攻等级+1，最多不超过10级；欢愉技等级+1，最多不超过15级。",
			"icon": "icon/skill/1502_skill.png"
		},
		{
			"id": "150204",
			"name": "命若素绡，拈羽点彩",
			"effect": "爻光终结技触发的阿哈的额外回合中，我方全体角色欢愉技造成的伤害为原伤害的150%。",
			"icon": "icon/skill/1502_rank4.png"
		},
		{
			"id": "150205",
			"name": "璎珞严饰，身如琉璃",
			"effect": "终结技等级+2，最多不超过15级；天赋等级+2，最多不超过15级；欢愉技等级+1，最多不超过15级。",
			"icon": "icon/skill/1502_ultimate.png"
		},
		{
			"id": "150206",
			"name": "牵丝渡引，天星垂虹",
			"effect": "我方全体目标的欢愉伤害增笑25%。爻光欢愉技的伤害倍率提高原倍率的100%。",
			"icon": "icon/skill/1502_rank6.png"
		}
	],
	skillsData: {
		"150201": {
			"id": "150201",
			"name": "雀翎鸣镝，过招有喜",
			"max_level": 10,
			"element": "Physical",
			"type": "Normal",
			"type_text": "普攻",
			"effect": "Blast",
			"effect_text": "扩散",
			"simple_desc": "对敌方单体造成少量物理属性伤害，对相邻目标造成少量物理属性伤害。",
			"desc": "对指定敌方单体造成等同于爻光<span class=\"textColor\">45%/54%/63%/72%/81%/90%/99%/108%/117%/126%</span>攻击力的物理属性伤害，同时对其相邻目标造成等同于爻光<span class=\"textColor\">15%/18%/21%/24%/27%/30%/33%/36%/39%/42%</span>攻击力的物理属性伤害。普攻恢复的能量提高至30点。",
			"params": [
				[.45, .15],
				[.54, .18],
				[.63, .21],
				[.72, .24],
				[.81, .27],
				[.9, .3],
				[.99, .33],
				[1.08, .36],
				[1.17, .39],
				[1.26, .42]
			],
			"icon": "icon/skill/1502_basic_atk.png",
			"AttributeBuff": [
				"额外能力·神闲意满：自身暴击伤害提高60%，施放欢愉技后，为我方恢复1个战技点。",
				"属性加成·暴击率强化：暴击率提高4%。",
				"属性加成·速度强化：速度提高3。",
				"属性加成·暴击率强化：暴击率提高4%。"
			]
		},
		"150202": {
			"id": "150202",
			"name": "十方光映，万法皆明",
			"max_level": 15,
			"element": "",
			"type": "BPSkill",
			"type_text": "战技",
			"effect": "Support",
			"effect_text": "辅助",
			"simple_desc": "展开结界，使我方全体目标欢愉度提高，且爻光施放普攻、战技后获得笑点。",
			"desc": "展开结界，持续<span class=\"textColor\">3</span>回合，自身每回合开始时结界持续回合数减1。结界持续期间，我方全体目标欢愉度提高，提高数值等同于爻光欢愉度的<span class=\"textColor\">10%/11%/12%/13%/14%/15%/16%/17%/18%/20%/21%/22%/23%/24%/25%</span>，且爻光施放普攻、战技后获得<span class=\"textColor\">3</span>个笑点。",
			"params": [
				[
					3,
					.1,
					3
				],
				[
					3,
					.11,
					3
				],
				[
					3,
					.12,
					3
				],
				[
					3,
					.13,
					3
				],
				[
					3,
					.14,
					3
				],
				[
					3,
					.15,
					3
				],
				[
					3,
					.1625,
					3
				],
				[
					3,
					.175,
					3
				],
				[
					3,
					.1875,
					3
				],
				[
					3,
					.2,
					3
				],
				[
					3,
					.21,
					3
				],
				[
					3,
					.22,
					3
				],
				[
					3,
					.23,
					3
				],
				[
					3,
					.24,
					3
				],
				[
					3,
					.25,
					3
				]
			],
			"icon": "icon/skill/1502_skill.png",
			"AttributeBuff": [
				"额外能力·鸿运鳞集：爻光获得【好活当赏】时，使其持续时间增加1回合。",
				"属性加成·欢愉度强化：欢愉度提高6%。",
				"属性加成·速度强化：速度提高4。",
				"属性加成·暴击率强化：暴击率提高5.3%。"
			]
		},
		"150203": {
			"id": "150203",
			"name": "霓裳铁羽，六爻皆吉",
			"max_level": 15,
			"element": "",
			"type": "Ultra",
			"type_text": "终结技",
			"effect": "Support",
			"effect_text": "辅助",
			"simple_desc": "获得笑点。使阿哈立即获得1个固定计入笑点的额外回合，并使我方全体目标全属性抗性穿透提高。",
			"desc": "获得<span class=\"textColor\">5</span>个笑点。使阿哈立即获得1个固定计入<span class=\"textColor\">20</span>笑点的额外回合，该回合不消耗笑点，并使我方全体目标全属性抗性穿透提高<span class=\"textColor\">10%/11%/12%/13%/14%/15%/16%/17%/18%/20%/21%/22%/23%/24%/25%</span>，持续<span class=\"textColor\">3</span>回合。",
			"params": [
				[
					5,
					.1,
					3,
					20,
					1
				],
				[
					5,
					.11,
					3,
					20,
					1
				],
				[
					5,
					.12,
					3,
					20,
					1
				],
				[
					5,
					.13,
					3,
					20,
					1
				],
				[
					5,
					.14,
					3,
					20,
					1
				],
				[
					5,
					.15,
					3,
					20,
					1
				],
				[
					5,
					.1625,
					3,
					20,
					1
				],
				[
					5,
					.175,
					3,
					20,
					1
				],
				[
					5,
					.1875,
					3,
					20,
					1
				],
				[
					5,
					.2,
					3,
					20,
					1
				],
				[
					5,
					.21,
					3,
					20,
					1
				],
				[
					5,
					.22,
					3,
					20,
					1
				],
				[
					5,
					.23,
					3,
					20,
					1
				],
				[
					5,
					.24,
					3,
					20,
					1
				],
				[
					5,
					.25,
					3,
					20,
					1
				]
			],
			"icon": "icon/skill/1502_ultimate.png"
		},
		"150204": {
			"id": "150204",
			"name": "屏开千光，遍观自在",
			"max_level": 15,
			"element": "",
			"type": "Talent",
			"type_text": "天赋",
			"effect": "Support",
			"effect_text": "辅助",
			"simple_desc": "爻光持有【好活当赏】时，我方目标施放攻击后触发【大吉大利】：对随机1个击中目标额外造成1次少量对应属性欢愉伤害。本次攻击若消耗战技点，该效果额外触发1次。本效果不视为1次攻击。",
			"desc": "爻光持有【好活当赏】时：\n使我方目标施放攻击后触发【大吉大利】效果，对随机1个击中的目标额外造成1次<span class=\"textColor\">10%/11%/12%/13%/14%/15%/16%/17%/18%/20%/21%/22%/23%/24%/25%</span>的对应属性欢愉伤害，本次攻击若消耗战技点，则额外触发1次【大吉大利】效果。\n触发【大吉大利】效果时若攻击者欢愉度低于爻光，则该次欢愉伤害使用爻光欢愉度来计算。\n触发【大吉大利】效果不视为1次攻击。",
			"params": [
				[.1],
				[.11],
				[.12],
				[.13],
				[.14],
				[.15],
				[.1625],
				[.175],
				[.1875],
				[.2],
				[.21],
				[.22],
				[.23],
				[.24],
				[.25]
			],
			"icon": "icon/skill/1502_talent.png"
		},
		"150206": {
			"id": "150206",
			"name": "雀翎鸣镝，过招有喜",
			"max_level": 1,
			"element": "Physical",
			"type": "MazeNormal",
			"type_text": "dev_连携",
			"effect": "MazeAttack",
			"effect_text": "",
			"simple_desc": "攻击敌人，进入战斗后削弱敌方目标对应属性韧性。",
			"desc": "攻击敌人，进入战斗后削弱敌方目标对应属性韧性。",
			"params": [],
			"icon": "icon/skill/1502_basic_atk.png",
			"AttributeBuff": [
				"额外能力·神闲意满：自身暴击伤害提高60%，施放欢愉技后，为我方恢复1个战技点。",
				"属性加成·暴击率强化：暴击率提高4%。",
				"属性加成·速度强化：速度提高3。",
				"属性加成·暴击率强化：暴击率提高4%。",
				"属性加成·暴击伤害强化：暴击伤害提高8%。",
				"属性加成·生命强化：生命值上限提高8%。",
				"属性加成·暴击率强化：暴击率提高5.3%。"
			]
		},
		"150207": {
			"id": "150207",
			"name": "浮光过隙，百无禁忌",
			"max_level": 1,
			"element": "",
			"type": "Maze",
			"type_text": "秘技",
			"effect": "Support",
			"effect_text": "辅助",
			"simple_desc": "进战自动触发1次战技。爻光在队伍中时，击碎可破坏物时立刻获得「红包」。",
			"desc": "使用秘技后，使下一次战斗开始时自动触发1次战技，此次触发不消耗战技点。爻光在队伍中时，击碎可破坏物时立刻获得「红包」，每个地球周内最多获得<span class=\"textColor\">8</span>个。",
			"params": [[8]],
			"icon": "icon/skill/1502_technique.png",
			"AttributeBuff": [
				"属性加成·暴击率强化：暴击率提高2.7%。",
				"属性加成·速度强化：速度提高2。",
				"额外能力·开屏有礼：爻光的速度大于等于120时，使自身欢愉度提高30%，之后每超过1点速度使自身欢愉度提高1%，最多计入200点超出的速度。",
				"属性加成·暴击率强化：暴击率提高2.7%。",
				"属性加成·欢愉度强化：欢愉度提高4%。"
			]
		},
		"150220": {
			"id": "150220",
			"name": "赠君一卦，火树银花",
			"max_level": 15,
			"element": "Physical",
			"type": "ElationDamage",
			"type_text": "欢愉技",
			"effect": "AoEAttack",
			"effect_text": "群攻",
			"simple_desc": "使敌方全体受到的伤害提高。对敌方全体造成物理属性欢愉伤害，随后对敌方随机单体造成少量物理属性欢愉伤害。",
			"desc": "使敌方全体陷入【凶星低语】状态，持续<span class=\"textColor\">3</span>回合。【凶星低语】状态下的敌方目标受到的伤害提高<span class=\"textColor\">16%</span>。对敌方全体造成<span class=\"textColor\">50%/55%/60%/65%/70%/75%/81%/87%/93%/100%/105%/110%/114%/120%/125%</span>的物理属性欢愉伤害，随后对敌方随机单体造成<span class=\"textColor\">5</span>次<span class=\"textColor\">10%/11%/12%/13%/14%/15%/16%/17%/18%/20%/21%/22%/23%/24%/25%</span>的物理属性欢愉伤害。",
			"params": [
				[
					1,
					.5,
					.16,
					3,
					5,
					.1
				],
				[
					1,
					.55,
					.16,
					3,
					5,
					.11
				],
				[
					1,
					.6,
					.16,
					3,
					5,
					.12
				],
				[
					1,
					.65,
					.16,
					3,
					5,
					.13
				],
				[
					1,
					.7,
					.16,
					3,
					5,
					.14
				],
				[
					1,
					.75,
					.16,
					3,
					5,
					.15
				],
				[
					1,
					.8125,
					.16,
					3,
					5,
					.1625
				],
				[
					1,
					.875,
					.16,
					3,
					5,
					.175
				],
				[
					1,
					.9375,
					.16,
					3,
					5,
					.1875
				],
				[
					1,
					1,
					.16,
					3,
					5,
					.2
				],
				[
					1,
					1.05,
					.16,
					3,
					5,
					.21
				],
				[
					1,
					1.1,
					.16,
					3,
					5,
					.22
				],
				[
					1,
					1.15,
					.16,
					3,
					5,
					.23
				],
				[
					1,
					1.2,
					.16,
					3,
					5,
					.24
				],
				[
					1,
					1.25,
					.16,
					3,
					5,
					.25
				]
			],
			"icon": null
		}
	},
	skill_tree: {
		"1502001": {
			"id": "1502001",
			"name": "",
			"max_level": 6,
			"desc": "",
			"params": [],
			"anchor": "Point01",
			"pre_points": [],
			"level_up_skills": [{
				"id": "150201",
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
							"id": "110261",
							"num": 2
						},
						{
							"id": "116001",
							"num": 5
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
							"id": "110262",
							"num": 2
						},
						{
							"id": "116002",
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
							"id": "110262",
							"num": 3
						},
						{
							"id": "116002",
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
							"num": 32e3
						},
						{
							"id": "110263",
							"num": 3
						},
						{
							"id": "116003",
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
							"num": 12e4
						},
						{
							"id": "110263",
							"num": 5
						},
						{
							"id": "116003",
							"num": 2
						}
					]
				}
			],
			"icon": "icon/skill/1502_basic_atk.png"
		},
		"1502002": {
			"id": "1502002",
			"name": "",
			"max_level": 10,
			"desc": "",
			"params": [],
			"anchor": "Point02",
			"pre_points": [],
			"level_up_skills": [{
				"id": "150202",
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
						"id": "116001",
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
							"id": "110261",
							"num": 3
						},
						{
							"id": "116001",
							"num": 5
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
							"id": "110262",
							"num": 2
						},
						{
							"id": "116002",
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
							"num": 15e3
						},
						{
							"id": "110262",
							"num": 4
						},
						{
							"id": "116002",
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
							"id": "110262",
							"num": 6
						},
						{
							"id": "116002",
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
							"num": 32e3
						},
						{
							"id": "110263",
							"num": 2
						},
						{
							"id": "116003",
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
							"num": 65e3
						},
						{
							"id": "110263",
							"num": 4
						},
						{
							"id": "110508",
							"num": 1
						},
						{
							"id": "116003",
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
							"num": 12e4
						},
						{
							"id": "110263",
							"num": 6
						},
						{
							"id": "241",
							"num": 1
						},
						{
							"id": "110508",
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
							"num": 25e4
						},
						{
							"id": "110263",
							"num": 12
						},
						{
							"id": "241",
							"num": 1
						},
						{
							"id": "110508",
							"num": 1
						}
					]
				}
			],
			"icon": "icon/skill/1502_skill.png"
		},
		"1502003": {
			"id": "1502003",
			"name": "",
			"max_level": 10,
			"desc": "",
			"params": [],
			"anchor": "Point03",
			"pre_points": [],
			"level_up_skills": [{
				"id": "150203",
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
						"id": "116001",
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
							"id": "110261",
							"num": 3
						},
						{
							"id": "116001",
							"num": 5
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
							"id": "110262",
							"num": 2
						},
						{
							"id": "116002",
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
							"num": 15e3
						},
						{
							"id": "110262",
							"num": 4
						},
						{
							"id": "116002",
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
							"id": "110262",
							"num": 6
						},
						{
							"id": "116002",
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
							"num": 32e3
						},
						{
							"id": "110263",
							"num": 2
						},
						{
							"id": "116003",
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
							"num": 65e3
						},
						{
							"id": "110263",
							"num": 4
						},
						{
							"id": "110508",
							"num": 1
						},
						{
							"id": "116003",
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
							"num": 12e4
						},
						{
							"id": "110263",
							"num": 6
						},
						{
							"id": "241",
							"num": 1
						},
						{
							"id": "110508",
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
							"num": 25e4
						},
						{
							"id": "110263",
							"num": 12
						},
						{
							"id": "241",
							"num": 1
						},
						{
							"id": "110508",
							"num": 1
						}
					]
				}
			],
			"icon": "icon/skill/1502_ultimate.png"
		},
		"1502004": {
			"id": "1502004",
			"name": "",
			"max_level": 10,
			"desc": "",
			"params": [],
			"anchor": "Point04",
			"pre_points": [],
			"level_up_skills": [{
				"id": "150204",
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
						"id": "116001",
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
							"id": "110261",
							"num": 3
						},
						{
							"id": "116001",
							"num": 5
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
							"id": "110262",
							"num": 2
						},
						{
							"id": "116002",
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
							"num": 15e3
						},
						{
							"id": "110262",
							"num": 4
						},
						{
							"id": "116002",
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
							"id": "110262",
							"num": 6
						},
						{
							"id": "116002",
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
							"num": 32e3
						},
						{
							"id": "110263",
							"num": 2
						},
						{
							"id": "116003",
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
							"num": 65e3
						},
						{
							"id": "110263",
							"num": 4
						},
						{
							"id": "110508",
							"num": 1
						},
						{
							"id": "116003",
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
							"num": 12e4
						},
						{
							"id": "110263",
							"num": 6
						},
						{
							"id": "241",
							"num": 1
						},
						{
							"id": "110508",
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
							"num": 25e4
						},
						{
							"id": "110263",
							"num": 12
						},
						{
							"id": "241",
							"num": 1
						},
						{
							"id": "110508",
							"num": 1
						}
					]
				}
			],
			"icon": "icon/skill/1502_talent.png"
		},
		"1502007": {
			"id": "1502007",
			"name": "",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point05",
			"pre_points": [],
			"level_up_skills": [{
				"id": "150207",
				"num": 1
			}],
			"levels": [{
				"promotion": 0,
				"level": 0,
				"properties": [],
				"materials": []
			}],
			"icon": "icon/skill/1502_technique.png"
		},
		"1502101": {
			"id": "1502101",
			"name": "开屏有礼",
			"max_level": 1,
			"desc": "爻光的速度大于等于#1[i]时，使自身欢愉度提高#2[i]%，之后每超过#3[i]点速度使自身欢愉度提高#4[i]%，最多计入#5[i]点超出的速度。",
			"params": [[
				120,
				.3,
				1,
				.01,
				200
			]],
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
						"id": "110261",
						"num": 2
					},
					{
						"id": "110508",
						"num": 1
					}
				]
			}],
			"icon": "icon/skill/1502_skilltree1.png"
		},
		"1502102": {
			"id": "1502102",
			"name": "神闲意满",
			"max_level": 1,
			"desc": "自身暴击伤害提高#4[i]%，施放欢愉技后，为我方恢复#1[i]个战技点。",
			"params": [[
				1,
				.25,
				.4,
				.6
			]],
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
						"id": "110262",
						"num": 4
					},
					{
						"id": "241",
						"num": 1
					},
					{
						"id": "110508",
						"num": 1
					}
				]
			}],
			"icon": "icon/skill/1502_skilltree2.png"
		},
		"1502103": {
			"id": "1502103",
			"name": "鸿运鳞集",
			"max_level": 1,
			"desc": "爻光获得【好活当赏】时，使其持续时间增加#2[i]回合。",
			"params": [[20, 1]],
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
						"num": 14e4
					},
					{
						"id": "110263",
						"num": 8
					},
					{
						"id": "241",
						"num": 1
					},
					{
						"id": "110508",
						"num": 1
					}
				]
			}],
			"icon": "icon/skill/1502_skilltree3.png"
		},
		"1502201": {
			"id": "1502201",
			"name": "暴击率强化",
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
					"type": "CriticalChanceBase",
					"value": .027
				}],
				"materials": [{
					"id": "2",
					"num": 2e3
				}, {
					"id": "116001",
					"num": 2
				}]
			}],
			"icon": "icon/property/IconCriticalChance.png"
		},
		"1502202": {
			"id": "1502202",
			"name": "速度强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point10",
			"pre_points": [],
			"level_up_skills": [],
			"levels": [{
				"promotion": 2,
				"level": 0,
				"properties": [{
					"type": "SpeedDelta",
					"value": 2
				}],
				"materials": [
					{
						"id": "2",
						"num": 5e3
					},
					{
						"id": "110261",
						"num": 2
					},
					{
						"id": "116001",
						"num": 6
					}
				]
			}],
			"icon": "icon/property/IconSpeed.png"
		},
		"1502203": {
			"id": "1502203",
			"name": "暴击率强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point11",
			"pre_points": ["1502101"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 3,
				"level": 0,
				"properties": [{
					"type": "CriticalChanceBase",
					"value": .027
				}],
				"materials": [
					{
						"id": "2",
						"num": 1e4
					},
					{
						"id": "110262",
						"num": 4
					},
					{
						"id": "116002",
						"num": 2
					}
				]
			}],
			"icon": "icon/property/IconCriticalChance.png"
		},
		"1502204": {
			"id": "1502204",
			"name": "欢愉度强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point12",
			"pre_points": ["1502101"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 3,
				"level": 0,
				"properties": [{
					"type": "ElationDamageAddedRatioBase",
					"value": .04
				}],
				"materials": [
					{
						"id": "2",
						"num": 1e4
					},
					{
						"id": "110262",
						"num": 4
					},
					{
						"id": "116002",
						"num": 2
					}
				]
			}],
			"icon": "icon/property/IconJoy.png"
		},
		"1502205": {
			"id": "1502205",
			"name": "暴击率强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point13",
			"pre_points": ["1502102"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 4,
				"level": 0,
				"properties": [{
					"type": "CriticalChanceBase",
					"value": .04
				}],
				"materials": [
					{
						"id": "2",
						"num": 18e3
					},
					{
						"id": "110262",
						"num": 4
					},
					{
						"id": "116002",
						"num": 3
					}
				]
			}],
			"icon": "icon/property/IconCriticalChance.png"
		},
		"1502206": {
			"id": "1502206",
			"name": "速度强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point14",
			"pre_points": ["1502205"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 5,
				"level": 0,
				"properties": [{
					"type": "SpeedDelta",
					"value": 3
				}],
				"materials": [
					{
						"id": "2",
						"num": 45e3
					},
					{
						"id": "110263",
						"num": 3
					},
					{
						"id": "116003",
						"num": 2
					}
				]
			}],
			"icon": "icon/property/IconSpeed.png"
		},
		"1502207": {
			"id": "1502207",
			"name": "暴击率强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point15",
			"pre_points": ["1502206"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 5,
				"level": 0,
				"properties": [{
					"type": "CriticalChanceBase",
					"value": .04
				}],
				"materials": [
					{
						"id": "2",
						"num": 45e3
					},
					{
						"id": "110263",
						"num": 3
					},
					{
						"id": "116003",
						"num": 2
					}
				]
			}],
			"icon": "icon/property/IconCriticalChance.png"
		},
		"1502208": {
			"id": "1502208",
			"name": "欢愉度强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point16",
			"pre_points": ["1502103"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 6,
				"level": 0,
				"properties": [{
					"type": "ElationDamageAddedRatioBase",
					"value": .06
				}],
				"materials": [
					{
						"id": "2",
						"num": 12e4
					},
					{
						"id": "110263",
						"num": 5
					},
					{
						"id": "116003",
						"num": 2
					}
				]
			}],
			"icon": "icon/property/IconJoy.png"
		},
		"1502209": {
			"id": "1502209",
			"name": "速度强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point17",
			"pre_points": ["1502208"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 0,
				"level": 75,
				"properties": [{
					"type": "SpeedDelta",
					"value": 4
				}],
				"materials": [
					{
						"id": "2",
						"num": 16e4
					},
					{
						"id": "110263",
						"num": 8
					},
					{
						"id": "116003",
						"num": 8
					}
				]
			}],
			"icon": "icon/property/IconSpeed.png"
		},
		"1502210": {
			"id": "1502210",
			"name": "暴击率强化",
			"max_level": 1,
			"desc": "",
			"params": [],
			"anchor": "Point18",
			"pre_points": ["1502209"],
			"level_up_skills": [],
			"levels": [{
				"promotion": 0,
				"level": 80,
				"properties": [{
					"type": "CriticalChanceBase",
					"value": .053
				}],
				"materials": [
					{
						"id": "2",
						"num": 16e4
					},
					{
						"id": "110263",
						"num": 8
					},
					{
						"id": "116003",
						"num": 8
					}
				]
			}],
			"icon": "icon/property/IconCriticalChance.png"
		},
		"1502420": {
			"id": "1502420",
			"name": "欢愉技",
			"max_level": 10,
			"desc": "",
			"params": [],
			"anchor": "Point22",
			"pre_points": [],
			"level_up_skills": [{
				"id": "150220",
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
						"id": "116001",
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
							"id": "110261",
							"num": 3
						},
						{
							"id": "116001",
							"num": 5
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
							"id": "110262",
							"num": 2
						},
						{
							"id": "116002",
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
							"num": 15e3
						},
						{
							"id": "110262",
							"num": 4
						},
						{
							"id": "116002",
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
							"id": "110262",
							"num": 6
						},
						{
							"id": "116002",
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
							"num": 32e3
						},
						{
							"id": "110263",
							"num": 2
						},
						{
							"id": "116003",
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
							"num": 65e3
						},
						{
							"id": "110263",
							"num": 4
						},
						{
							"id": "116003",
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
							"num": 12e4
						},
						{
							"id": "110263",
							"num": 6
						},
						{
							"id": "116003",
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
							"num": 25e4
						},
						{
							"id": "110263",
							"num": 12
						},
						{
							"id": "116003",
							"num": 4
						}
					]
				}
			],
			"icon": "icon/skill/1502_elation.png"
		}
	},
	materials: [
		[{
			"id": "2",
			"num": 4e3
		}, {
			"id": "116001",
			"num": 5
		}],
		[{
			"id": "2",
			"num": 8e3
		}, {
			"id": "116001",
			"num": 10
		}],
		[
			{
				"id": "2",
				"num": 16e3
			},
			{
				"id": "116002",
				"num": 6
			},
			{
				"id": "110431",
				"num": 3
			}
		],
		[
			{
				"id": "2",
				"num": 4e4
			},
			{
				"id": "116002",
				"num": 9
			},
			{
				"id": "110431",
				"num": 7
			}
		],
		[
			{
				"id": "2",
				"num": 8e4
			},
			{
				"id": "116003",
				"num": 6
			},
			{
				"id": "110431",
				"num": 20
			}
		],
		[
			{
				"id": "2",
				"num": 16e4
			},
			{
				"id": "116003",
				"num": 9
			},
			{
				"id": "110431",
				"num": 35
			}
		],
		[]
	],
	values: [
		{
			"hp": {
				"base": 168.96,
				"step": 8.448
			},
			"atk": {
				"base": 63.36,
				"step": 3.168
			},
			"def": {
				"base": 89.1,
				"step": 4.455
			},
			"spd": {
				"base": 101,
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
				"base": 236.544,
				"step": 8.448
			},
			"atk": {
				"base": 88.704,
				"step": 3.168
			},
			"def": {
				"base": 124.74,
				"step": 4.455
			},
			"spd": {
				"base": 101,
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
				"base": 304.128,
				"step": 8.448
			},
			"atk": {
				"base": 114.048,
				"step": 3.168
			},
			"def": {
				"base": 160.38,
				"step": 4.455
			},
			"spd": {
				"base": 101,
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
				"base": 371.712,
				"step": 8.448
			},
			"atk": {
				"base": 139.392,
				"step": 3.168
			},
			"def": {
				"base": 196.02,
				"step": 4.455
			},
			"spd": {
				"base": 101,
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
				"base": 439.296,
				"step": 8.448
			},
			"atk": {
				"base": 164.736,
				"step": 3.168
			},
			"def": {
				"base": 231.66,
				"step": 4.455
			},
			"spd": {
				"base": 101,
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
				"base": 506.88,
				"step": 8.448
			},
			"atk": {
				"base": 190.08,
				"step": 3.168
			},
			"def": {
				"base": 267.3,
				"step": 4.455
			},
			"spd": {
				"base": 101,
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
				"base": 574.464,
				"step": 8.448
			},
			"atk": {
				"base": 215.424,
				"step": 3.168
			},
			"def": {
				"base": 302.94,
				"step": 4.455
			},
			"spd": {
				"base": 101,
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
	portrait: "image/character_portrait/1502.png"
};

export { data_default as default };