import React from 'react';
import { Page, Section, Face } from './CardKit';
import type { Recipe } from '@src/model/miao/recipe';
export default function RecipeCard({ data: d }: { data: Recipe }) {
  return (
    <Page game='gs' title={d.title} tag={d.tag} meta={d.meta} kind='materials' footer={d.footer}>
      <Section title={d.tag === '摹本摆设' ? '摆设明细' : '所需材料'} extra={d.items.length + ' 种'}>
        <div className='paper' style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', padding: '6px 22px', columnGap: 24 }}>
          {d.items.map((a, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '18px 0', borderBottom: '1px solid #e3d5be' }}>
              <Face game='item' src={a.icon} name={a.name} square />
              <strong style={{ flex: 1, fontSize: 22 }}>{a.name}</strong>
              <strong style={{ fontSize: 24, color: '#94632f' }}>×{a.num}</strong>
            </div>
          ))}
        </div>
      </Section>
    </Page>
  );
}
