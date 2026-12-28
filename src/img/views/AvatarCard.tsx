import React from 'react';

import { Page, Face } from './CardKit.js';

export interface AvatarWeapon {
  id: number;
  name: string;
  type: number;
  rarity: number;
  level: number;
  affix_level: number;
  icon: string;
}
export interface AvatarInfo {
  id: number;
  name: string;
  element: string;
  fetter: number;
  level: number;
  rarity: number;
  actived_constellation_num: number;
  weapon: AvatarWeapon;
  icon: string;
  image: string;
  side_icon?: string;
}
export interface AvatarCardData {
  uid: string;
  game: string;
  title: string;
  avatar: AvatarInfo;
}

export default function AvatarCard({ data: d }: { data: AvatarCardData }) {
  const a = d.avatar,
    zzz = d.game === 'zzz',
    sr = d.game === 'sr';
  const rank = (x: AvatarInfo) => (x.actived_constellation_num ?? 0) + (sr ? '魂' : zzz ? '影' : '命');

  return (
    <Page game={d.game} kind='portrait-card' tag={d.title} title={a.name} uid={d.uid} meta={[a.element, 'Lv.' + a.level, rank(a)].join(' · ')}>
      <div className='portrait-stage'>
        <div className='orbit' />
        {a.image ? <img src={a.image} /> : <Face name={a.name} game={d.game} src={a.icon} star={a.rarity} />}
      </div>
      <div className='paper row'>
        <div>
          {a.fetter > 0 && <b>好感等级 {a.fetter}</b>}
          <h3>{'★'.repeat(Math.min(5, Math.max(0, a.rarity)))}</h3>
        </div>
        {a.weapon && (
          <div className='pair'>
            <Face square name={a.weapon.name} src={a.weapon.icon} game='item' star={a.weapon.rarity} />
            <div>
              <strong>{a.weapon.name}</strong>
              <small>
                Lv.{a.weapon.level} · 精炼 {a.weapon.affix_level}
              </small>
            </div>
          </div>
        )}
      </div>
    </Page>
  );
}
