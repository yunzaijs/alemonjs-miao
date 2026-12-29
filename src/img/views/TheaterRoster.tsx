import React from 'react';
import { Page, Section, Metrics, Face, Empty } from './CardKit';
import type { eligibleActors } from '@src/model/miao/theaterStage';
export default function TheaterRoster({ data: d }: { data: ReturnType<typeof eligibleActors> }) {
  return (
    <Page
      game='gs'
      title='剧诗练度'
      kind='materials'
      tag={d.month + ' · ' + d.allowed}
      meta={'最高难度 · Lv.' + d.minimum + ' 起 · ' + d.page + ' / ' + d.pages + ' 页'}
      footer='按当前持有角色匹配该期规则，开幕角色只统计自有等级。试用和好友助战未计入。'
    >
      <Metrics
        items={[
          ['规则匹配', d.total],
          ['等级达标', d.ready],
          ['待培养', d.total - d.ready]
        ]}
      />
      {d.items.length ? (
        <Section title='候选角色' extra={d.allowed + ' · 特邀 · 开幕'}>
          <div className='paper' style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 15, padding: 20 }}>
            {d.items.map(a => (
              <div key={a.id} style={{ textAlign: 'center', fontSize: 18 }}>
                <Face name={a.name} game='gs' src={a.icon} star={a.rarity} mark={a.level} />
                <b>{a.name}</b>
                <div style={{ color: a.ready ? '#85623b' : '#bb4d40' }}>
                  {a.reason}
                  {a.ready ? '' : ' · 待培养'}
                </div>
              </div>
            ))}
          </div>
        </Section>
      ) : (
        <Empty>没有符合当期条件的持有角色</Empty>
      )}
    </Page>
  );
}
