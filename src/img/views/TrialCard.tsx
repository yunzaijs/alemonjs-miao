import React from 'react';
import { Page, Section, Face, Metrics, Empty } from './CardKit';
import type { simulate } from '@src/model/miao/trialPull';
type TrialData = Exclude<ReturnType<typeof simulate>, string>;
export default function TrialCard({ data: d }: { data: TrialData & { icons: Record<string, string | undefined> } }) {
  return (
    <Page
      game={d.b.game}
      title={d.b.kind === 'role' ? '模拟角色池' : d.b.game === 'gs' ? '模拟武器池' : '模拟光锥池'}
      tag='模拟体验'
      kind='pools'
      meta={d.b.title + ' · ' + (d.target || '未定轨')}
      footer='本地简化模拟 · 四星仅展示当期精选 · 与实际抽卡记录独立'
    >
      <Metrics
        items={[
          ['累计模拟', d.state.total],
          ['五星垫抽', d.state.pity],
          ['下个五星', d.state.fate ? '定轨必出' : d.state.guaranteed ? '必出 UP' : '普通']
        ]}
      />
      <Section title='本期精选' extra={d.b.five.join(' · ')}>
        {!d.draws.length ? (
          <Empty>选择单抽或十连开始模拟</Empty>
        ) : (
          <div className='paper' style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 12, padding: 18 }}>
            {d.draws.map(x => (
              <div
                key={x.index}
                style={{
                  textAlign: 'center',
                  background: x.star === 5 ? '#f7e3bf' : x.star === 4 ? '#e7e0fa' : '#e1e9f2',
                  borderRadius: 14,
                  padding: '16px 4px',
                  color: '#343d52',
                  fontSize: 19
                }}
              >
                <Face game={d.b.kind === 'role' ? d.b.game : 'item'} name={x.name} star={x.star} src={d.icons[x.name]} />
                <div>{'★'.repeat(x.star)}</div>
                <strong>{x.name}</strong>
                <div style={{ fontSize: 16 }}>第 {x.index} 抽</div>
              </div>
            ))}
          </div>
        )}
      </Section>
    </Page>
  );
}
