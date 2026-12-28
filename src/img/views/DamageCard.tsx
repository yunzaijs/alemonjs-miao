import React from 'react';
import { Page, Section, Metrics, Face } from './CardKit';
import type { DamageReport } from '@src/model/miao/damage';
import type { ProfileAvatar } from '@src/model/miao/enka';
const pct = (n: number) => (n * 100).toFixed(1) + '%';

export default function DamageCard({ data: { uid, avatar: a, report: d } }: { data: { uid: string; avatar: ProfileAvatar; report: DamageReport } }) {
  const rail = d.game === 'sr',
    gold = rail ? '#a36b19' : '#916b42';
  const panel = {
    padding: '8px 18px',
    borderRadius: rail ? 3 : 15,
    border: rail ? '2px dashed #c3c5c8' : '4px double #dbccb6',
    background: rail ? '#f1f2f4' : '#f7f2ea',
    color: '#394557'
  };
  const max = Math.max(1, ...d.rows.map(x => x.expected));
  const labels = rail ? { a: '普攻', e: '战技', q: '终结技' } : { a: '普攻', e: '战技', q: '爆发' };

  return (
    <Page
      game={d.game}
      uid={uid}
      title={a.name + ' · 伤害估算'}
      tag={d.stance || '静态面板'}
      kind='damage'
      meta={['Lv.' + a.level, a.weapon?.name].filter(Boolean).join(' · ')}
      hero={<Face src={a.icon} game={d.game} name={a.name} star={a.rarity} />}
    >
      <Metrics
        items={[
          ['攻击力', Math.floor(d.atk)],
          ['暴击率', pct(d.crit)],
          ['暴击伤害', pct(d.cd)]
        ]}
      />
      {!!d.notes.length && (
        <Section
          title='战斗状态'
          extra={rail ? '已击破目标' : !d.butterfly ? '单次元素命中' : d.stance.startsWith('低血') ? '生命值 49% · 开启战技' : '生命值高于 50%'}
        >
          <div style={{ ...panel, fontSize: 20, lineHeight: 1.8, padding: 16 }}>
            {d.notes.map(note => (
              <div key={note}>
                <span style={{ color: gold }}>✦ </span>
                {note}
              </div>
            ))}
          </div>
        </Section>
      )}
      <Section title='技能伤害' extra='单个目标 · 按暴击率加权'>
        <div style={panel}>
          {d.rows.map((x, i) => (
            <div key={i} style={{ borderTop: i ? '1px solid #d8d4cd' : '', padding: '15px 0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
                <b style={{ fontSize: 18, color: gold, background: '#ffffffbd', padding: '4px 9px', borderRadius: 5 }}>
                  {labels[x.slot]} Lv.{x.lv}
                </b>
                <b style={{ fontSize: 22, flex: 1 }}>{x.title}</b>
                <span style={{ fontSize: 18 }}>期望</span>
                <b style={{ fontSize: 29, color: gold }}>{x.expected.toLocaleString('en-US')}</b>
              </div>
              <div style={{ background: '#dddbd7', height: 7, borderRadius: 5, margin: '10px 0' }}>
                <div style={{ height: 7, borderRadius: 5, width: (x.expected / max) * 100 + '%', background: rail ? '#efb54c' : '#c49e6d' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 19, color: '#626b77' }}>
                <span>倍率 {x.ratio}%</span>
                {d.reaction && <span>无反应期望 {x.baseline}</span>}
                <span>增伤 {pct(x.bonus)}</span>
                <span>未暴击 {x.normal}</span>
                <span>暴击 {x.critical}</span>
              </div>
            </div>
          ))}
        </div>
      </Section>
      <Section title='计算条件' extra={'目标 Lv.' + d.level + ' · 抗性 ' + pct(d.resist)}>
        <div style={{ ...panel, fontSize: 20, lineHeight: 1.65, padding: 16 }}>
          防御乘区 {pct(d.defense)}。
          {d.stance ? '按未触发临时增益的面板计算，仅叠加上方列出的状态。' : rail ? '已击破目标，未计天赋增幅。' : '静态攻击力，未计附魔与战技转换。'}
          {d.reaction ? '单次命中，无反应期望保留相同增伤。不计附着频率与队友增益。' : rail ? '不计队友增益与击破伤害。' : '不计命座追加等级、反应与队伍增益。'}
        </div>
      </Section>
    </Page>
  );
}
