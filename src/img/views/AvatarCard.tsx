import React from 'react';

import { Page, Face, Section, Empty } from './CardKit.js';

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
  /** 标题 (如 "老婆", "老公", "角色卡片") */
  title: string;
  /** 关系称呼 (如 "老婆", "老公") 仅单角色模式 */
  relation?: string;
  /** 单角色模式 */
  avatar?: AvatarInfo;
  /** 列表模式 */
  avatars?: AvatarInfo[];
}

export default function AvatarCard({ data: d }: { data: AvatarCardData }) {
  const a = d.avatar,
    zzz = d.game === 'zzz',
    sr = d.game === 'sr',
    list = [...(d.avatars ?? [])].sort((x, y) => y.level - x.level || y.rarity - x.rarity || y.actived_constellation_num - x.actived_constellation_num);
  const rank = (x: AvatarInfo) => (x.actived_constellation_num ?? 0) + (sr ? '魂' : zzz ? '影' : '命');

  return (
    <Page
      game={d.game}
      kind={a ? 'portrait-card' : 'collection'}
      tag={d.relation ?? d.title}
      title={a?.name ?? d.title}
      uid={d.uid}
      meta={a ? [a.element, 'Lv.' + a.level, rank(a)].join(' · ') : undefined}
    >
      {a ? (
        <>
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
        </>
      ) : (
        <Section title={zzz ? '我的代理人' : '我的角色'} extra={'共 ' + list.length + ' 位'}>
          {!list.length && <Empty>暂无角色记录</Empty>}
          <div className='collection-grid'>
            {list.map(x => (
              <div key={x.id}>
                <Face square name={x.name} game={d.game} src={x.icon} star={x.rarity} mark={zzz ? (x.rarity >= 5 ? 'S' : 'A') : rank(x)} />
                <strong>{x.name}</strong>
                <small>
                  Lv.{x.level} · {x.element} {zzz && rank(x)}
                </small>
              </div>
            ))}
          </div>
        </Section>
      )}
    </Page>
  );
}
