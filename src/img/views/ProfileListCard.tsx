import { calcRankValues } from '@src/model/miao/profileRank';
import React from 'react';
import type { ProfileData } from '@src/model/miao/enka.js';
import { Page, Section, Face, Gear, Empty } from './CardKit.js';

interface Props {
  data: ProfileData & { game: string; source?: string; servName?: string; reload?: boolean };
}

export default function ProfileListCard({ data: d }: Props) {
  return (
    <Page
      game={d.game}
      title={d.nickname || '面板列表'}
      uid={d.uid}
      meta={d.level ? 'Lv.' + d.level : undefined}
      kind='profiles'
      tag={d.stale ? '历史面板' : d.reload ? '本地重算' : d.cached ? '缓存面板' : '面板列表'}
      footer={d.source ?? [d.servName ?? (d.game === 'sr' ? 'Mihomo' : 'Enka'), d.updateTime].filter(Boolean).join(' · ')}
    >
      {d.source && !d.stale && (
        <div
          className='paper'
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 22px',
            borderLeft: '5px solid ' + (d.game === 'sr' ? '#f2b64b' : '#c7a370')
          }}
        >
          <b>{d.cached ? '本地缓存' : '本次拉取'}</b>
          <span>北京时间 {d.updateTime}</span>
        </div>
      )}
      {d.stale && (
        <Section title='历史展示柜' extra='历史数据'>
          <div className='paper'>上次成功查询于 {d.updateTime}，以下配装可能已变化。</div>
        </Section>
      )}
      <Section title='角色展示' extra={d.avatars.length + ' 位'}>
        {!d.avatars.length && <Empty>暂无公开角色</Empty>}
        {d.avatars.map(a => (
          <div key={a.id} className='paper profile-row'>
            <Face game={d.game} src={a.icon} name={a.name} star={a.rarity} />
            <div>
              <div className='row'>
                <h3>
                  {a.name} <em>{a.element}</em>
                </h3>
                <b>
                  Lv.{a.level} · {a.cons}
                  {d.game === 'sr' ? '魂' : '命'}
                </b>
              </div>
              {d.reload && a.artifacts?.length ? (
                <p>
                  装备评分 {calcRankValues(a).mark?.toFixed(1) ?? '—'} · 双暴 {calcRankValues(a).crit?.toFixed(1) ?? '—'}
                </p>
              ) : null}
              <Gear game={d.game} avatar={a} />
            </div>
          </div>
        ))}
      </Section>
      <p className='note'>
        发送 /{d.game === 'sr' ? '星铁' : '原神'}角色名面板 {d.uid} 查看对应展示柜
      </p>
    </Page>
  );
}
