import React from 'react';
import { Page, Section, Metrics } from './CardKit.js';
import type { enemyValues } from '@src/model/miao/enemyValues';
export default function EnemyValues({ data: d }: { data: Exclude<ReturnType<typeof enemyValues>, string> }) {
  return (
    <Page
      kind='enemy-values'
      tag='原魔档案 · 属性估算'
      title={d.title}
      meta={'Lv.' + d.level}
      footer='Atlas 基础数据 · 按未舍入曲线计算 · 副本倍率以游戏实际为准'
    >
      <Section title='等级属性' extra={'等级 ' + d.level}>
        <Metrics
          items={[
            ['生命值', d.hp.text],
            ['攻击力', d.atk.text]
          ]}
        />
      </Section>
      <Section title='计算明细' extra='等级曲线 × 个体倍率 × 环境倍率'>
        {['生命值', '攻击力'].map((name, i) => (
          <div key={name} style={{ display: 'flex', justifyContent: 'space-between', padding: 16, fontSize: 23 }}>
            <b>{name}</b>
            {i ? d.atk.formula : d.hp.formula}
          </div>
        ))}
        {d.buffs.map((b, i) => (
          <div key={i} style={{ padding: 12, fontSize: 20 }}>
            {b.label} · 生命 ×{b.hp} · 攻击 ×{b.atk}
          </div>
        ))}
      </Section>
    </Page>
  );
}
