import React from 'react';

import { Page, Section } from './CardKit.js';
import Emblem from './Emblem.js';
export interface WeaponWikiData {
  game?: string;
  name: string;
  rarity?: number;
  weaponType: string;
}

export default function WeaponWikiCard({ data: d }: { data: WeaponWikiData }) {
  const sr = d.game === 'sr' || d.weaponType === '光锥';

  return (
    <Page game={sr ? 'sr' : 'gs'} kind='blueprint' title={d.name} tag={sr ? '光锥图鉴' : '武器图鉴'} meta={d.weaponType}>
      <div className='paper schematic'>
        <div className='diagram'>
          <Emblem name={d.weaponType} />
        </div>
        <div>
          <h3>{d.weaponType}</h3>
          <b>{d.rarity ? '★'.repeat(d.rarity) : '稀有度未收录'}</b>
          <p>基础攻击力 —</p>
          <p>副属性 —</p>
          <p>最高等级 {sr ? 'Lv.80' : 'Lv.90'}</p>
        </div>
      </div>
      <Section title='突破材料'>
        <div className='paper tags'>
          {[sr ? '光锥材料' : '武器突破材料', '精英怪物掉落', '普通怪物掉落'].map(t => (
            <em key={t}>{t}</em>
          ))}
        </div>
      </Section>
      <p className='note'>详细属性与材料数据尚未收录</p>
    </Page>
  );
}
