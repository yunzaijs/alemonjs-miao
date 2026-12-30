import React from 'react';
import { Page, Section, Face, Metrics } from './CardKit';
import type { BackupReport } from '@src/model/miao/profileBackup';
export default function BackupCard({ data: d }: { data: BackupReport & { rows: (BackupReport['rows'][number] & { faceImg?: string })[] } }) {
  const a = d.rows[0];
  const g = d.op === '备份配装' ? a?.gear : undefined;

  if (g) {
    return (
      <Page
        game={d.game}
        uid={d.uid}
        title={a.name + ' · 备份配装'}
        kind='profiles'
        tag={d.page + ' / ' + d.pages}
        meta={d.at}
        footer='私人备份 · 恢复仅切换本地版本，不改变游戏数据'
      >
        <Section title={g.weapon?.name ?? '未装备'} extra={g.weapon ? 'Lv.' + g.weapon.level + ' · ' + g.weapon.affix + '阶' : ''}>
          <div className='paper' style={{ padding: 20, fontSize: 22, lineHeight: 1.8 }}>
            <b>
              Lv.{a.stats.等级} · {d.game === 'gs' ? '命座' : '星魂'} {a.stats.命座 ?? a.stats.星魂} · 技能 {a.stats.技能}
            </b>
            <div>
              {(g.stats?.length
                ? g.stats.map(x => x.name + ' ' + x.value)
                : ['攻击力 ' + a.stats.攻击力, '暴击率 ' + a.stats.暴击率, '暴击伤害 ' + a.stats.暴击伤害]
              ).join(' · ')}
            </div>
            <div>{g.weapon?.stats?.map(x => x.name + ' ' + x.value).join(' · ')}</div>
          </div>
        </Section>
        <Section title={d.game === 'gs' ? '圣遗物' : '遗器与位面饰品'} extra={g.artifacts.length + ' 件'}>
          {g.artifacts.map(x => (
            <div className='paper' key={x.pos} style={{ padding: 18, marginBottom: 10, fontSize: 21, lineHeight: 1.7 }}>
              <b>
                {x.pos} · {x.name || x.setName} +{x.level} · {x.mainName} {x.mainValue}
              </b>
              <div>{x.subStats.map(y => y.name + ' ' + y.value).join(' · ')}</div>
            </div>
          ))}
          {!g.artifacts.length && <div>本版无装备记录</div>}
        </Section>
      </Page>
    );
  }
  const rail = d.game === 'sr';

  return (
    <Page game={d.game} uid={d.uid} title={d.op} kind='profiles' tag='私人展示柜' meta={d.at} footer='备份保留 30 天 · 恢复只切换本地版本，不改变游戏数据'>
      <Metrics
        items={[
          ['展示角色', d.total],
          ['变化角色', d.base ? d.changed : '—'],
          ['页码', d.page + ' / ' + d.pages]
        ]}
      />
      <Section title={d.base ? '角色变化' : '面板摘要'} extra={d.base ? '对比 ' + d.base : '首次保存'}>
        {d.rows.map(a => (
          <div key={a.id} className='paper' style={{ padding: 18, display: 'flex', gap: 18, alignItems: 'flex-start', marginBottom: 12 }}>
            <Face src={'faceImg' in a ? String(a.faceImg ?? '') : undefined} name={a.name} game={d.game} star={a.rarity} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3>
                  {a.name} <em>Lv.{a.stats.等级}</em>
                </h3>
                <b style={{ color: rail ? '#a16917' : '#895e39', fontSize: 20 }}>{a.status}</b>
              </div>
              <div style={{ fontSize: 20, lineHeight: 1.65, color: '#4e596a', overflowWrap: 'anywhere' }}>
                {a.changes.length ? (
                  a.changes.map(([key, old, value]) => (
                    <div
                      key={key}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr 22px 1fr',
                        gap: 8,
                        padding: '9px 12px',
                        alignItems: 'center',
                        borderBottom: '1px solid #a493792e',
                        background: rail ? '#f2f2f2' : '#f8f3eb'
                      }}
                    >
                      <b>{key}</b>
                      <span style={{ textAlign: 'right', color: '#6c7380' }}>{old}</span>
                      <span>→</span>
                      <strong style={{ textAlign: 'right', color: rail ? '#945c08' : '#855732' }}>{value}</strong>
                    </div>
                  ))
                ) : (
                  <>
                    <div>
                      攻击 {a.stats.攻击力} · 双暴 {a.stats.暴击率} / {a.stats.暴击伤害}
                    </div>
                    <div>
                      {rail ? a.stats.光锥 : a.stats.武器} · 技能 {a.stats.技能}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </Section>
    </Page>
  );
}
