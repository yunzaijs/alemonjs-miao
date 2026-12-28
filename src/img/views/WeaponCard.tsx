import React from 'react';

import { Page, Section, Metrics, Face, Empty } from './CardKit.js';

interface WeaponInfo {
  id: number;
  name: string;
  type: number;
  rarity: number;
  level: number;
  promote_level: number;
  affix_level: number;
  icon: string;
}
interface AvatarWithWeapon {
  id: number;
  name: string;
  rarity: number;
  icon: string;
  weapon: WeaponInfo;
}
export interface WeaponCardData {
  uid: string;
  avatars: AvatarWithWeapon[];
  filterText: string;
}
export default function WeaponCard({ data }: { data: WeaponCardData }) {
  const { uid, avatars = [], filterText } = data;

  let list = avatars.filter(a => a.weapon && a.weapon.rarity > 1);

  let filterRarity = 0;

  if (/五星|5星/.test(filterText)) {
    filterRarity = 5;
  } else if (/四星|4星/.test(filterText)) {
    filterRarity = 4;
  }

  if (filterRarity > 0) {
    list = list.filter(a => a.weapon.rarity === filterRarity);
  }

  list.sort((a, b) => {
    const diff = b.weapon.rarity - a.weapon.rarity;

    if (diff !== 0) {
      return diff;
    }

    const lvDiff = b.weapon.level - a.weapon.level;

    if (lvDiff !== 0) {
      return lvDiff;
    }

    return b.weapon.affix_level - a.weapon.affix_level;
  });

  const count5 = list.filter(a => a.weapon.rarity === 5).length;
  const count4 = list.filter(a => a.weapon.rarity === 4).length;
  const countOther = list.filter(a => a.weapon.rarity <= 3).length;

  return (
    <Page kind='armory' uid={uid} title='武器一览' tag={filterText || '装备库'}>
      <Metrics
        items={[
          ['五星', count5],
          ['四星', count4],
          ['其他', countOther]
        ]}
      />
      <Section title='装备明细' extra={list.length + ' 件'}>
        <div className='arsenal'>
          {list.map(a => (
            <div key={a.id} className='paper'>
              <Face game='item' src={a.weapon.icon} name={a.weapon.name} star={a.weapon.rarity} square mark={'精' + a.weapon.affix_level} />
              <div>
                <strong>{a.weapon.name}</strong>
                <b>Lv.{a.weapon.level}</b>
                <div className='pair'>
                  <Face name={a.name} src={a.icon} />
                  {a.name}
                </div>
              </div>
            </div>
          ))}
        </div>
        {!list.length && <Empty>暂无符合条件的武器</Empty>}
      </Section>
    </Page>
  );
}
