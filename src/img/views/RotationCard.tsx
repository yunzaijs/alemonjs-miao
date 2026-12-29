import React from 'react';
import { Page, Section, Face, Gauge, Metrics } from './CardKit.js';
import type { Rotation } from '@src/model/miao/rotation';

export type Data = {
  faces: Record<string, string | undefined>;
  game: 'gs' | 'sr';
  uid: string;
  records: Rotation[];
  title: string;
  list: boolean;
  meta: string;
};
const fmt = (n: number) => n.toLocaleString('zh-CN');
const label = (r: Rotation) => r.members.map(m => m.name).join(' · ');
const line = { display: 'flex', alignItems: 'center', gap: 14, padding: '14px 4px', borderBottom: '1px solid #b7a77c44', fontSize: 21 };

export default function RotationCard({ data: d }: { data: Data }) {
  const r = d.records[0];
  const before = d.records[1];

  return (
    <Page
      game={d.game}
      title={d.title}
      tag='模拟计算 · 期望值'
      kind='rotation'
      meta={d.meta}
      uid={d.uid}
      footer={
        r.av
          ? '固定面板速度 · 每回合执行一项 · 战技点按指定条件计算 · 无拉条或额外回合'
          : r.command.startsWith('排轴')
            ? '基础冷却 · 初始满能量 · 回能由用户指定 · 动作间隔为假设值'
            : '按指定技能行与次数计算 · 仅计显式联动 · 未模拟冷却与能量循环'
      }
    >
      <Section title={label(r)} extra={'目标 Lv.' + r.enemy}>
        <Metrics
          items={[
            [d.list ? '本页首条总伤' : '预期总伤', fmt(r.total)],
            r.av ? ['行动值', r.av] : ['时长', r.duration ? r.duration + ' 秒' : '未指定'],
            r.av ? ['每百行动值', fmt(Math.round((r.total * 100) / r.av))] : ['秒伤', r.dps === undefined ? '—' : fmt(r.dps)]
          ]}
        />
        {d.list && before && (
          <div style={{ padding: 12, fontSize: 20 }}>
            首条较第二条 · 总伤差 {fmt(r.total - before.total)}{' '}
            {r.av && before.av
              ? '每百行动值差 ' + fmt(Math.round((100 * r.total) / r.av) - Math.round((100 * before.total) / before.av))
              : r.dps !== undefined && before.dps !== undefined
                ? '秒伤差 ' + fmt(r.dps - before.dps)
                : '仅比较总伤'}
            {r.enemy !== before.enemy ? ' 目标等级不同' : ''}
          </div>
        )}
        {!d.list &&
          r.members.map(m => (
            <div style={line} key={m.name}>
              <Face game={d.game} name={m.name} src={d.faces[m.name]} />
              <div style={{ flex: 1 }}>
                <b>{m.name}</b>
                <Gauge value={(100 * m.amount) / (r.total || 1)} />
              </div>
              <b>{fmt(m.amount)}</b>
              <span>{((100 * m.amount) / (r.total || 1)).toFixed(1)}%</span>
            </div>
          ))}
      </Section>
      {d.list ? (
        <Section title='历史记录' extra='最近 20 条 · 留存 30 天'>
          {d.records.map((x, i) => (
            <div key={i} style={line}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <b>{label(x)}</b>
                <div style={{ fontSize: 17, opacity: 0.78 }}>
                  {new Date(x.created).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })} · Lv.{x.enemy}
                </div>
                <div style={{ fontSize: 17, overflowWrap: 'anywhere' }}>{x.command}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <b>{fmt(x.total)}</b>
                <div>{x.av ? fmt(Math.round((100 * x.total) / x.av)) + ' / 百AV' : x.dps === undefined ? '—' : fmt(x.dps) + ' / 秒'}</div>
              </div>
            </div>
          ))}
        </Section>
      ) : (
        <Section title='行动过程' extra='单步伤害 / 累计'>
          {r.steps.map((x, i) => (
            <div key={i} style={line}>
              <b>{x.at === undefined ? '#' + (i + 1) : r.av ? Number(x.at.toFixed(2)) + ' AV' : x.at + 's'}</b>
              <div style={{ flex: 1 }}>
                <b>{x.name}</b> {x.title} ×{x.times}
                <div style={{ fontSize: 18 }}>{x.condition}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <b>{fmt(x.amount)}</b>
                <div style={{ fontSize: 17 }}>累计 {fmt(x.total)}</div>
              </div>
            </div>
          ))}
        </Section>
      )}
    </Page>
  );
}
