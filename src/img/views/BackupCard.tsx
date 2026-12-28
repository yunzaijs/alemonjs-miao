import React from 'react';
import { Page, Section, Face, Metrics } from './CardKit';
import type { BackupReport } from '@src/model/miao/profileBackup';
export default function BackupCard({ data: d }: { data: BackupReport & { rows: (BackupReport['rows'][number] & { faceImg?: string })[] } }) {
  const rail = d.game === 'sr';

  return (
    <Page game={d.game} uid={d.uid} title={d.op} kind='profiles' tag='私人展示柜' meta={d.at} footer='备份保留 30 天 · 恢复只切换对比基准，不改变游戏数据'>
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
                    <div key={key}>
                      {key} · {old} → <b>{value}</b>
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
