import React from 'react';
import { Page, Section, Face } from './CardKit.js';
import type { MaterialGap, TrainingPlan } from '@src/model/miao/materialGap';

export default function MaterialGapCard({
  name,
  face,
  full,
  data,
  plan
}: {
  plan?: TrainingPlan;
  name: string;
  face?: string;
  full: boolean;
  data: MaterialGap;
}) {
  return (
    <Page
      game='sr'
      title={name}
      tag={plan ? '剩余缺口' : '材料缺口'}
      kind='material-gap'
      hero={<Face name={name} src={face} game='sr' />}
      meta={plan ? plan.label : full ? '从零培养 · 晋阶、技能与节点解锁' : '从零培养 · 晋阶与技能'}
    >
      <style>
        {
          '.gap-count{display:flex;background:#242329;color:white;padding:18px;border-radius:12px;text-align:center}.gap-count .gap-stat{flex:1;border-left:1px solid #ffffff30}.gap-count .gap-stat:first-child{border:none}.gap-count .gap-stat b{color:#fff;display:block;font-size:33px}.gap-count span{color:#e3ded6;font-size:18px}.gap-row{display:grid;grid-template-columns:minmax(0,1fr) repeat(3,102px);align-items:center;text-align:center;padding:11px 0;font-size:22px}.gap-row+ .gap-row{border-top:1px solid #d3d1cc}.gap-row .gap-label{display:flex;text-align:left;align-items:center;gap:10px;font-size:20px}.gap-row img,.gap-empty{width:48px;height:48px;border-radius:6px;flex:none}.gap-empty{display:grid;place-items:center;background:#ede7dd;color:#977940}.gap-row.head{color:#645b4b;font-size:18px}'
        }
      </style>
      <div className='gap-count'>
        {[
          ['已足够', data.enough],
          ['有缺口', data.lacking],
          ['未返回', data.unknown]
        ].map(([label, value]) => (
          <div className='gap-stat' key={label}>
            <b>{value}</b>
            <span>{label}</span>
          </div>
        ))}
      </div>
      {plan && plan.skills.length > 0 && (
        <Section title='技能目标' extra='当前 → 目标'>
          <div className='paper' style={{ display: 'flex', padding: '18px 6px' }}>
            {plan.skills.map(({ name, from, to }, i) => (
              <div key={name} style={{ flex: 1, textAlign: 'center', borderLeft: i ? '1px dashed #c3bbaa' : 'none' }}>
                <div style={{ color: '#68615b', fontSize: 18 }}>{name}</div>
                <div style={{ fontSize: 24, fontWeight: 700, marginTop: 6 }}>
                  {from === to ? (
                    <span style={{ color: '#747474' }}>{to}</span>
                  ) : (
                    <>
                      {from} <span style={{ color: '#978568' }}>→</span> <span style={{ color: '#a55712' }}>{to}</span>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}
      <Section title='材料对照' extra={'已核对 ' + data.known + ' / ' + data.rows.length + ' 种'}>
        <div className='paper' style={{ padding: '10px 22px' }}>
          <div className='gap-row head'>
            <div className='gap-label'>材料</div>
            <span>{plan ? '还需' : '总需求'}</span>
            <span>持有</span>
            <span>缺口</span>
          </div>
          {data.rows.map(row => (
            <div className='gap-row' key={row.id}>
              <div className='gap-label'>
                {row.icon ? <img src={row.icon} /> : <span className='gap-empty'>◇</span>}
                {row.name}
              </div>
              <span>{row.num}</span>
              <span>{row.owned ?? '—'}</span>
              <b style={{ color: row.gap === undefined ? '#716d69' : row.gap ? '#ad5814' : '#347469' }}>{row.gap === undefined ? '未知' : row.gap || '足够'}</b>
            </div>
          ))}
        </div>
      </Section>
      <p style={{ fontSize: 18, lineHeight: 1.65, color: '#605950', marginTop: 18 }}>
        {plan ? '手填进度，不计节点、经验、信用点与合成。' : '按满级总需求减去当前库存，未扣除已完成的培养进度，不折算合成。'}
        养成工具未返回的材料以「—」标记。
      </p>
    </Page>
  );
}
