import React from 'react';
import { Page, Section, Metrics, Face } from './CardKit';
import type { HealingReport } from '@src/model/miao/healing';
import type { ProfileAvatar } from '@src/model/miao/enka';

export default function HealingCard({ data: { uid, avatar: a, report: r } }: { data: { uid: string; avatar: ProfileAvatar; report: HealingReport } }) {
  const amount = (n: number) => (Number.isFinite(n) ? Math.round(n).toLocaleString('en-US') : '—');
  const first =
    r.base === 'def'
      ? ['防御力', amount(r.defense)]
      : r.base === 'hp'
        ? ['生命上限', amount(r.hp)]
        : r.base === 'atk'
          ? ['攻击力', amount(r.attack)]
          : ['治疗基础', '固定值'];
  const low = r.heals.some(x => x.low !== undefined);
  const cone = r.cone;

  return (
    <Page
      game='sr'
      uid={uid}
      kind='damage'
      title={a.name + ' · 治疗量'}
      tag={r.soul ? (r.enhanced ? '强化 · ' : '') + '星魂 ' + r.soul : r.enhanced ? '强化版' : '单次估算'}
      meta={['Lv.' + a.level, a.weapon?.name].filter(Boolean).join(' · ')}
      hero={<Face src={a.icon} game='sr' name={a.name} star={a.rarity} />}
    >
      <Metrics
        items={[
          [first[0], first[1]],
          [cone ? '基础治疗加成' : '治疗量加成', Number((r.bonus * 100).toFixed(2)) + '%'],
          ['目标', '单人']
        ]}
      />
      {r.abundance && (
        <Section title={r.abundance.title} extra={r.abundance.extra}>
          <div style={{ background: '#eff0f2', border: '2px dashed #c9c6c1', padding: '12px 20px' }}>
            {r.abundance.lines.map((x, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 22,
                  padding: '12px 0',
                  borderTop: i ? '1px dashed #cfb990' : ''
                }}
              >
                <span>{x.label}</span>
                <b style={{ color: '#996713' }}>{x.value}</b>
              </div>
            ))}
          </div>
        </Section>
      )}
      {cone && (
        <Section title={cone.name} extra={'叠影 ' + cone.affix}>
          <div style={{ borderLeft: '6px solid #c5a162', background: '#f4efe6', padding: '18px 20px', color: '#4e412d', fontSize: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <b style={{ flex: 1 }}>{cone.label}</b>
              {!!cone.slots && <b style={{ fontSize: 25, color: '#9a681c' }}>治疗 +{Number((cone.bonus * 100).toFixed(2))}%</b>}
            </div>
            {r.effects.map(x => (
              <div
                key={x.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: 12,
                  marginTop: 12,
                  borderTop: '1px dashed #cfb990'
                }}
              >
                <span>{x.label}</span>
                <b style={{ color: '#8e601b', fontSize: 24 }}>{x.value}</b>
              </div>
            ))}
            {cone.record > 0 && <div style={{ marginTop: 14, fontSize: 18 }}>在指令后加「记录治疗5000」指定数值，不重复计算治疗加成。</div>}
            {r.extra.map(x => (
              <div key={x.hp} style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #d9c9a9', display: 'flex', gap: 14 }}>
                <span style={{ flex: 1 }}>
                  {x.title} · {r.base === 'def' ? '防御' : '生命'} {amount(x.hp)}
                </span>
                <b style={{ color: '#216d61' }}>+{amount(x.value)}</b>
                {x.low !== undefined && <b>低血 +{amount(x.low)}</b>}
              </div>
            ))}
            {cone.target && <div style={{ fontSize: 18, marginTop: 12 }}>指定目标时，在指令后加「目标生命6500」。</div>}
          </div>
        </Section>
      )}
      <Section title='技能效果' extra={low ? '常规 / ' + (r.abundance?.lowLabel ?? '生命 ≤ 30%') : '群体技能按每人计算'}>
        <div style={{ background: '#efefef', padding: 14, border: '2px dashed #c9c6c1' }}>
          {r.heals.map((h, i) => (
            <div
              key={h.title}
              style={{
                display: 'flex',
                alignItems: 'center',
                background: '#fff',
                borderLeft: '6px solid #ccb390',
                padding: '18px 20px',
                gap: 20,
                marginTop: i ? 10 : 0
              }}
            >
              <div style={{ flex: 1 }}>
                <b style={{ fontSize: 24 }}>{h.title}</b>
                <span style={{ marginLeft: 12, fontSize: 18, color: '#80663f' }}>
                  {h.lv ? 'Lv.' + h.lv : a.id === 1409 || a.id === 1222 || a.id === 1105 ? '星魂' : '行迹'}
                </span>
                <div style={{ fontSize: 19, marginTop: 7, color: '#666976' }}>{h.formula}</div>
                {h.before !== undefined && (
                  <div style={{ fontSize: 18, color: '#926a22', marginTop: 6 }}>
                    未触发 {amount(h.before)} · 提升 +{amount(h.value - h.before)}
                  </div>
                )}
              </div>
              <b style={{ fontSize: 32, color: h.stat === 'max' ? '#966720' : '#217565' }}>+{amount(h.value)}</b>
              {h.low !== undefined && <b style={{ fontSize: 32, color: '#996713', minWidth: 114, textAlign: 'right' }}>+{amount(h.low)}</b>}
            </div>
          ))}
        </div>
      </Section>
      <Section title='计算条件' extra='公开面板'>
        <div style={{ background: '#eff0f2', border: '2px dashed #c9c6c1', padding: '14px 20px', fontSize: 20, lineHeight: 1.65, color: '#343b46' }}>
          {[...r.notes, cone ? '常驻属性沿用面板，仅加入上述光锥条件。未计受治疗加成和溢出。' : '未计目标受治疗加成、溢出及临时光锥效果。'].map(note => (
            <div key={note}>
              <span style={{ color: '#976820' }}>✦ </span>
              {note}
            </div>
          ))}
        </div>
      </Section>
    </Page>
  );
}
