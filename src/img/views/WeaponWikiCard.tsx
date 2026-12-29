import React from 'react';
import { Page, Section } from './CardKit';
import Emblem from './Emblem';
import type { Equipment, EquipmentPlan } from '@src/model/miao/equipment';
export default function WeaponWikiCard({ data: d, plan }: { data: Equipment; plan?: EquipmentPlan }) {
  const rail = d.game === 'sr';
  const bg = rail ? '#eff0f2' : '#f7f2ea';
  const panel = { background: bg, borderRadius: rail ? 4 : 15, border: rail ? '2px dashed #c4c6c9' : '4px double #dacbb3', color: '#364259', padding: 20 };
  const info = d.info;
  const materials = plan?.materials ?? info?.materials ?? [];

  return (
    <Page game={d.game} title={d.name} tag={d.type + (plan ? '养成' : '图鉴')} meta={d.tags.slice(0, 4).join(' · ')} kind='blueprint'>
      <div style={{ ...panel, display: 'flex', alignItems: 'center', gap: 26 }}>
        <div
          style={{
            width: 155,
            height: 155,
            display: 'grid',
            placeItems: 'center',
            background: 'linear-gradient(140deg,#f6f1e7,#dfd0b6)',
            borderRadius: rail ? 6 : 16
          }}
        >
          {d.icon ? <img src={d.icon} width={148} height={148} style={{ objectFit: 'contain' }} /> : <Emblem name={d.type} />}
        </div>
        {plan ? (
          <div style={{ flex: 1 }}>
            <b style={{ fontSize: 32 }}>
              Lv. {plan.from}
              {plan.promoted ? '+' : ''} → {plan.to}
              {plan.promote ? '+' : ''}
            </b>
            <div style={{ fontSize: 24, marginTop: 10 }}>
              升级经验 <strong style={{ color: '#916631' }}>{plan.exp.toLocaleString('en-US')}</strong>
            </div>
            {!rail && (
              <div style={{ fontSize: 20, marginTop: 10 }}>
                精锻用魔矿 × {plan.ore} · 摩拉 {plan.mora?.toLocaleString('en-US')}
              </div>
            )}
            <div style={{ fontSize: 20, marginTop: 12 }}>{plan.caps.length ? '突破等级 ' + plan.caps.join(' / ') : '此区间无需突破'}</div>
          </div>
        ) : (
          <div style={{ flex: 1 }}>
            <b style={{ fontSize: 26, color: '#916631' }}>{info?.level ? info.level + ' 属性' : d.type}</b>
            {info?.stats.length ? (
              info.stats.map((line, i) => (
                <div key={i} style={{ marginTop: 6, borderTop: '1px solid #c6b59955', paddingTop: 7, fontSize: 23 }}>
                  {line}
                </div>
              ))
            ) : (
              <p style={{ fontSize: 22 }}>{d.tags.join(' · ')}</p>
            )}
          </div>
        )}
      </div>
      {!plan && !!info?.skill && (
        <Section title={rail ? '光锥技能' : '武器效果'}>
          <div style={{ ...panel, whiteSpace: 'pre-line', fontSize: 22, lineHeight: 1.7, overflowWrap: 'anywhere' }}>{info.skill}</div>
        </Section>
      )}
      {!!materials.length && (
        <Section title={plan ? '突破材料' : '培养材料'} extra={plan ? '区间合计' : '百科合计'}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {materials.map(x => (
              <div key={x.name} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: 12, borderRadius: 12, background: bg, color: '#39475e' }}>
                {x.icon && <img src={x.icon} width={59} height={59} style={{ objectFit: 'contain' }} />}
                <b style={{ fontSize: 20, flex: 1 }}>{x.name}</b>
                <b style={{ fontSize: 21, color: '#905f28' }}>×{x.num}</b>
              </div>
            ))}
          </div>
        </Section>
      )}
      {!!d.effects.length && (
        <Section title='套装效果'>
          {d.effects.map((x, i) => (
            <div key={i} style={{ ...panel, fontSize: 23, lineHeight: 1.62, marginTop: 10 }}>
              {x}
            </div>
          ))}
        </Section>
      )}
      {!!d.parts.length && (
        <Section title='套装部件'>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 9 }}>
            {d.parts.map((x, i) => (
              <div key={i} style={{ background: bg, textAlign: 'center', padding: 8, borderRadius: 13, color: '#39475e' }}>
                {x.icon && <img width={96} src={x.icon} />}
                <div style={{ fontSize: 18, color: '#906226' }}>{x.slot}</div>
                <b style={{ fontSize: 19 }}>{x.name}</b>
              </div>
            ))}
          </div>
        </Section>
      )}
      {plan && <p className='note'>等级后带 + 表示已突破，未扣除库存。{rail ? '信用点仅计晋阶。' : '魔矿按整块向上取整，摩拉估算含升级与突破。'}</p>}
      {!plan && !info && !d.parts.length && !d.effects.length && <p className='note'>暂时只能读取目录，详细属性请稍后重试。</p>}
    </Page>
  );
}
