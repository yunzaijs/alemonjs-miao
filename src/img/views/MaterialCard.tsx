import React from 'react';

import { Page, Section } from './CardKit.js';

interface MaterialInfo {
  name: string;
  region: string;
  domain: string;
  week: number;
  type: 'talent' | 'weapon';
}

/** 原神 — 天赋素材 */
const GS_TALENT_MATERIALS: MaterialInfo[] = [
  // 蒙德
  { name: '自由', region: '蒙德', domain: '忘却之峡', week: 1, type: 'talent' },
  { name: '抗争', region: '蒙德', domain: '忘却之峡', week: 2, type: 'talent' },
  { name: '诗文', region: '蒙德', domain: '忘却之峡', week: 3, type: 'talent' },
  // 璃月
  { name: '繁荣', region: '璃月', domain: '太山府', week: 1, type: 'talent' },
  { name: '勤劳', region: '璃月', domain: '太山府', week: 2, type: 'talent' },
  { name: '黄金', region: '璃月', domain: '太山府', week: 3, type: 'talent' },
  // 稻妻
  { name: '浮世', region: '稻妻', domain: '菫色之庭', week: 1, type: 'talent' },
  { name: '风雅', region: '稻妻', domain: '菫色之庭', week: 2, type: 'talent' },
  { name: '天光', region: '稻妻', domain: '菫色之庭', week: 3, type: 'talent' },
  // 须弥
  { name: '诤言', region: '须弥', domain: '昏识塔', week: 1, type: 'talent' },
  { name: '巧思', region: '须弥', domain: '昏识塔', week: 2, type: 'talent' },
  { name: '笃行', region: '须弥', domain: '昏识塔', week: 3, type: 'talent' },
  // 枫丹
  { name: '公平', region: '枫丹', domain: '苍白的遗荣', week: 1, type: 'talent' },
  { name: '正义', region: '枫丹', domain: '苍白的遗荣', week: 2, type: 'talent' },
  { name: '秩序', region: '枫丹', domain: '苍白的遗荣', week: 3, type: 'talent' },
  // 纳塔
  { name: '竞争', region: '纳塔', domain: '荣花之期', week: 1, type: 'talent' },
  { name: '燃焰', region: '纳塔', domain: '荣花之期', week: 2, type: 'talent' },
  { name: '冲突', region: '纳塔', domain: '荣花之期', week: 3, type: 'talent' }
];

/** 原神 — 武器素材 */
const GS_WEAPON_MATERIALS: MaterialInfo[] = [
  // 蒙德
  { name: '高塔孤王', region: '蒙德', domain: '塞西莉亚苗圃', week: 1, type: 'weapon' },
  { name: '凛风奔狼', region: '蒙德', domain: '塞西莉亚苗圃', week: 2, type: 'weapon' },
  { name: '狮牙斗士', region: '蒙德', domain: '塞西莉亚苗圃', week: 3, type: 'weapon' },
  // 璃月
  { name: '孤云寒林', region: '璃月', domain: '震雷连山密宫', week: 1, type: 'weapon' },
  { name: '雾海云间', region: '璃月', domain: '震雷连山密宫', week: 2, type: 'weapon' },
  { name: '漆黑陨铁', region: '璃月', domain: '震雷连山密宫', week: 3, type: 'weapon' },
  // 稻妻
  { name: '鸣神御灵', region: '稻妻', domain: '砂流之庭', week: 1, type: 'weapon' },
  { name: '今昔剧画', region: '稻妻', domain: '砂流之庭', week: 2, type: 'weapon' },
  { name: '远海夷地', region: '稻妻', domain: '砂流之庭', week: 3, type: 'weapon' },
  // 须弥
  { name: '绿洲花园', region: '须弥', domain: '有顶塔', week: 1, type: 'weapon' },
  { name: '纯圣露滴', region: '须弥', domain: '有顶塔', week: 2, type: 'weapon' },
  { name: '烈日威权', region: '须弥', domain: '有顶塔', week: 3, type: 'weapon' },
  // 枫丹
  { name: '悠古弦音', region: '枫丹', domain: '深潮的余响', week: 1, type: 'weapon' },
  { name: '纯露之心', region: '枫丹', domain: '深潮的余响', week: 2, type: 'weapon' },
  { name: '纯圣之泪', region: '枫丹', domain: '深潮的余响', week: 3, type: 'weapon' },
  // 纳塔
  { name: '炽热之心', region: '纳塔', domain: '焰色的记忆', week: 1, type: 'weapon' },
  { name: '夜风呢喃', region: '纳塔', domain: '焰色的记忆', week: 2, type: 'weapon' },
  { name: '圣灵之纪', region: '纳塔', domain: '焰色的记忆', week: 3, type: 'weapon' }
];

const WEEK_LABELS: Record<number, string> = {
  1: '周一/周四',
  2: '周二/周五',
  3: '周三/周六',
  0: '周日 (全部可刷)'
};

const DAY_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

const REGION_COLORS: Record<string, string> = {
  蒙德: '#5ec4b6',
  璃月: '#c6923a',
  稻妻: '#b47cc6',
  须弥: '#7cb342',
  枫丹: '#42a5f5',
  纳塔: '#ef5350'
};

// ─── 数据类型 ────────────────────────────────────────

export interface MaterialCardData {
  game: string;
  /** 目标星期几 0=日 1=一 ... 6=六 */
  weekday: number;
  /** 显示文本: "今天" / "明天" / "周X" */
  dayLabel: string;
}

// ─── 辅助 ────────────────────────────────────────────

function getMaterialWeek(weekday: number): number {
  // 周日=0 全部; 周一=1,周四=1; 周二=2,周五=2; 周三=3,周六=3
  if (weekday === 0) {
    return 0;
  }

  return ((weekday - 1) % 3) + 1;
}

interface RegionGroup {
  region: string;
  talents: MaterialInfo[];
  weapons: MaterialInfo[];
}

function groupByRegion(talents: MaterialInfo[], weapons: MaterialInfo[]): RegionGroup[] {
  const regionOrder = ['蒙德', '璃月', '稻妻', '须弥', '枫丹', '纳塔'];
  const map = new Map<string, RegionGroup>();

  for (const r of regionOrder) {
    map.set(r, { region: r, talents: [], weapons: [] });
  }

  for (const t of talents) {
    map.get(t.region)?.talents.push(t);
  }

  for (const w of weapons) {
    map.get(w.region)?.weapons.push(w);
  }

  return regionOrder.map(r => map.get(r)!).filter(g => g.talents.length > 0 || g.weapons.length > 0);
}

// ─── 子组件 ──────────────────────────────────────────

export default function MaterialCard({ data }: { data: MaterialCardData }) {
  const week = getMaterialWeek(data.weekday);
  const isSunday = data.weekday === 0;
  const dayText = DAY_LABELS[data.weekday] ?? '未知';

  // 过滤当日可用素材
  const talents = isSunday ? GS_TALENT_MATERIALS : GS_TALENT_MATERIALS.filter(m => m.week === week);
  const weapons = isSunday ? GS_WEAPON_MATERIALS : GS_WEAPON_MATERIALS.filter(m => m.week === week);

  const groups = groupByRegion(talents, weapons);

  return (
    <Page kind='domains' title={data.dayLabel + '素材'} tag='秘境轮换' meta={dayText + ' · ' + (isSunday ? '全部开放' : WEEK_LABELS[week])}>
      <Section title='可挑战秘境' extra='天赋培养 / 武器突破'>
        {groups.map(g => (
          <div key={g.region} className='paper region'>
            <strong style={{ background: REGION_COLORS[g.region] }}>{g.region}</strong>
            {[g.talents, g.weapons].map((items, i) => (
              <div key={i}>
                <small>{items[0]?.domain || '—'}</small>
                <b>{items.map(x => x.name).join(' · ')}</b>
              </div>
            ))}
          </div>
        ))}
      </Section>
    </Page>
  );
}
