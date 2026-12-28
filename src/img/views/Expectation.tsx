import React from 'react';
import { Page, Section } from './CardKit';
import { percent, type Estimate } from '@src/model/miao/expectation';
export default function Expectation({ data: d }: { data: Estimate }) {
  const rail = d.game === 'sr',
    p = d.pool,
    focus = d.rows[d.index];
  const gold = rail ? '#b97817' : '#93693b';
  const panel = {
    background: rail ? '#f1f2f4' : '#f7f2ea',
    border: rail ? '2px dashed #c6c7ca' : '4px double #ddceb6',
    borderRadius: rail ? 4 : 15,
    padding: '8px 20px',
    color: '#354053'
  };
  const prefix = d.copies ? d.copies - 1 + ' 命 + ' : '';

  return (
    <Page
      game={d.game}
      kind='forecast'
      title={prefix + p.name + '期望'}
      tag='本地模型'
      meta={p.name + '已垫 ' + d.pity + ' 抽 · ' + (d.guaranteed ? '下个五星必出目标' : '普通状态')}
    >
      <div style={{ ...panel, display: 'flex', padding: '24px 0', textAlign: 'center' }}>
        {[
          ['可用抽数', d.budget],
          [prefix + focus.title + ' 达成率', percent(focus.chance)],
          ['平均所需抽数', focus.mean.toFixed(1)]
        ].map(([k, v], i) => (
          <div key={k} style={{ flex: 1, borderLeft: i ? '1px solid #cfc8bd' : '', fontSize: 20 }}>
            <b style={{ display: 'block', fontSize: 37, color: i === 1 ? gold : '#333c50' }}>{v}</b>
            {k}
          </div>
        ))}
      </div>
      <Section title='目标达成概率' extra={d.copies ? '每行含角色 ' + (d.copies - 1) + ' 命' : '从未持有目标开始'}>
        <div style={panel}>
          {[['目标', '达成率', '平均抽数', '50% 所需', '90% 所需'], ...d.rows.map(x => [x.title, percent(x.chance), x.mean.toFixed(1), x.median, x.safe])].map(
            (row, i) => (
              <div key={i} style={{ padding: '13px 8px', background: i === d.index + 1 ? '#fff' : '', borderBottom: '1px solid #d8d4cd' }}>
                <div
                  style={{ display: 'grid', alignItems: 'center', gridTemplateColumns: '1fr 1.25fr 1fr 1fr 1fr', fontSize: i ? 23 : 19, textAlign: 'right' }}
                >
                  {row.map((cell, j) => (
                    <b key={j} style={{ color: j === 1 ? gold : undefined, textAlign: j ? 'right' : 'left' }}>
                      {cell}
                    </b>
                  ))}
                </div>
                {!!i && (
                  <div style={{ height: 6, marginTop: 10, borderRadius: 4, background: '#dedbd5' }}>
                    <div style={{ height: '100%', borderRadius: 4, background: rail ? '#efb546' : '#c2a06e', width: d.rows[i - 1].chance * 100 + '%' }} />
                  </div>
                )}
              </div>
            )
          )}
        </div>
      </Section>
      <Section title='估算条件' extra='非官方概率'>
        <div style={{ ...panel, lineHeight: 1.75, fontSize: 20, padding: 18 }}>
          {p.name}五星基础率 {percent(p.base)}，第 {p.soft} 抽起每抽增加 {Math.round(p.step * 100)} 个百分点，最迟 {p.hard} 抽。普通五星按 {percent(p.rate)}{' '}
          命中目标，未命中则下一次必出。
          {d.copies ? '角色按零垫抽、普通状态和 55% 命中率另计。' : ''}
          <div>50% 和 90% 列为累计达成概率达到相应水平的最少抽数。</div>
        </div>
      </Section>
    </Page>
  );
}
