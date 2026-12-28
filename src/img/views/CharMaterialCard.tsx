import React from 'react';

import { Page, Section, Face } from './CardKit.js';
import type { GsCharacterData } from '@src/model/miao/gsData.js';
import Emblem from './Emblem.js';
export interface CharMaterialData {
  name: string;
  abbr: string;
  element: string;
  rarity: number;
  weaponType: string;
  faceImg?: string;
  materialIcons?: Record<string, string>;
  gsData?: GsCharacterData;
}

export default function CharMaterialCard({ data: d }: { data: CharMaterialData }) {
  const m = d.gsData?.materials;
  const categories = [
    {
      title: '角色突破',
      items: [
        ['元素宝石', m?.gem],
        ['首领掉落', m?.boss],
        ['区域特产', m?.specialty],
        ['普通掉落', m?.normal]
      ]
    },
    {
      title: '天赋培养',
      items: [
        ['天赋书', m?.talent],
        ['周本掉落', m?.weekly],
        ['普通掉落', m?.normal]
      ]
    }
  ];

  return (
    <Page title={d.name} kind='shopping' tag='养成清单' meta={d.element + ' · ' + d.weaponType} hero={<Face name={d.name} src={d.faceImg} star={d.rarity} />}>
      {categories.map(c => (
        <Section key={c.title} title={c.title}>
          <div className='paper supplies'>
            {c.items.map(([label, x], i) => (
              <div key={i}>
                <i>
                  {x && d.materialIcons?.[x] ? (
                    <img style={{ width: '100%', height: '100%', objectFit: 'contain' }} src={d.materialIcons[x]} />
                  ) : (
                    <Emblem name='素材' />
                  )}
                </i>
                <div>
                  <small>{label}</small>
                  <strong>{x ?? '未收录'}</strong>
                </div>
              </div>
            ))}
          </div>
        </Section>
      ))}
    </Page>
  );
}
