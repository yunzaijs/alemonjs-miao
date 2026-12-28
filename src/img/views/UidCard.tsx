import React from 'react';

import { Page, Section, Metrics, Gauge, Face } from './CardKit.js';
export interface UidStats {
  activeDay?: number;
  chestCount?: number;
  buddies?: number;
  challengeProgress?: string;
  achievement?: number;
  wayPoint?: number; // 锚点
  avatar?: number;
  avatar5?: number; // 五星角色数
  goldCount?: number; // 金卡总数
  commonChest?: number;
  exquisiteChest?: number;
  preciousChest?: number;
  luxuriousChest?: number;
  magicChest?: number;
}

export interface UidExploration {
  name: string;
  pct: number; // 探索度百分比 (0~100)
}

export interface UidAvatar {
  id: number;
  name: string;
  element: string;
  level: number;
  rarity: number;
  cons: number;
  fetter: number;
  icon: string;
}

export interface UidCardData {
  uid: string;
  game: string;
  playerIcon?: string;
  nickname: string;
  level: number;
  /** 是否为自有Cookie */
  isSelfCk: boolean;
  stats: UidStats;
  exploration: UidExploration[];
  avatars: UidAvatar[];
}

// ─── 活跃天数格式化 ──────────────────────────────────

function formatActiveDay(num?: number): string {
  if (!num) {
    return '';
  }
  const year = Math.floor(num / 365);
  const month = Math.floor((num % 365) / 30.41);
  const day = Math.floor((num % 365) % 30.41);
  let msg = '';

  if (year > 0) {
    msg += `${year}年`;
  }
  if (month > 0) {
    msg += `${month}个月`;
  }
  if (day > 0) {
    msg += `${day}天`;
  }

  return msg;
}

// ─── 宝箱配置 ────────────────────────────────────────

const CHEST_MAP = [
  { key: 'commonChest', title: '普通', max: 2807 },
  { key: 'exquisiteChest', title: '精致', max: 1245 },
  { key: 'preciousChest', title: '珍贵', max: 638 },
  { key: 'luxuriousChest', title: '华丽', max: 282 },
  { key: 'magicChest', title: '奇馈', max: 145 }
] as const;

// ─── 统计栏 key → 标题 ──────────────────────────────

const STAT_ITEMS: Array<{ key: keyof UidStats; label: string }> = [
  { key: 'chestCount', label: '开启战利品' },
  { key: 'challengeProgress', label: '忘却之庭' },
  { key: 'buddies', label: '已获邦布' },
  { key: 'wayPoint', label: '锚点' },
  { key: 'avatar5', label: '五星角色' },
  { key: 'goldCount', label: '金卡总数' }
];

export default function UidCard({ data }: { data: UidCardData }) {
  const { game, stats, avatars, exploration } = data;
  const zzz = game === 'zzz';
  const sr = game === 'sr';
  const label = zzz ? '代理人' : '角色';
  const chests = CHEST_MAP.filter(c => stats[c.key] !== undefined);
  const extra = STAT_ITEMS.filter(s => stats[s.key] !== undefined && stats[s.key] !== '');

  const name = zzz ? '绳匠' : sr ? '开拓者' : '旅行者';

  return (
    <Page
      game={game}
      title={
        <>
          {data.nickname || name} {data.level > 0 && <em>Lv.{data.level}</em>}
        </>
      }
      tag={name + '档案'}
      kind='account'
      uid={data.uid}
      hero={
        data.playerIcon ? (
          <Face src={data.playerIcon} name={name} game='user' />
        ) : (
          <span className='sigil'>{data.nickname?.slice(0, 1) || name.slice(0, 1)}</span>
        )
      }
      footer={formatActiveDay(stats.activeDay)}
    >
      <Metrics
        items={[
          ['活跃天数', stats.activeDay],
          ['已获' + label, stats.avatar],
          ['达成成就', stats.achievement]
        ]}
      />
      {extra.length > 0 && (
        <div className='minis'>
          {extra.map(s => (
            <div key={s.key}>
              <b>{stats[s.key]}</b>
              {s.label}
            </div>
          ))}
        </div>
      )}
      {avatars.length > 0 && (
        <Section title={'我的' + label} extra={'共 ' + avatars.length + ' 位'}>
          <div className='roster'>
            {avatars.map(a => (
              <div key={a.id}>
                <Face game={game} src={a.icon} name={a.name} star={a.rarity} mark={zzz ? (a.rarity >= 5 ? 'S' : 'A') : a.cons + (sr ? '魂' : '命')} />
                <b>{a.name}</b>
                <small>
                  Lv.{a.level} {zzz && ' · ' + a.cons + '影'}
                </small>
              </div>
            ))}
          </div>
        </Section>
      )}
      {exploration.length > 0 && (
        <Section title={zzz ? '区域收集' : '世界探索'}>
          <div className='areas'>
            {exploration.map((a, i) => (
              <div key={i}>
                <div className='row'>
                  <strong>{a.name}</strong>
                  <b>{a.pct}%</b>
                </div>
                <Gauge value={a.pct} />
              </div>
            ))}
          </div>
        </Section>
      )}
      {chests.length > 0 && (
        <Section title='宝箱收集'>
          <div className='paper minis'>
            {chests.map(c => (
              <div key={c.key}>
                <b>{stats[c.key]}</b>
                {c.title}
              </div>
            ))}
          </div>
        </Section>
      )}
      {!data.isSelfCk && <p className='note'>绑定米游社账号后可查看更完整的记录</p>}
    </Page>
  );
}
