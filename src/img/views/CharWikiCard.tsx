import React from 'react';

import { Page, Section, Face, clean, Empty } from './CardKit.js';
import type { GsCharacterData } from '@src/model/miao/gsData.js';
import { Lore } from './AtlasCard.js';
export interface CharWikiData {
  name: string;
  abbr: string;
  element: string;
  rarity: number;
  weaponType: string;
  faceImg?: string;
  gsData?: GsCharacterData;
  /** wiki / talent / cons */
  mode: 'wiki' | 'talent' | 'cons';
}

export default function CharWikiCard({ data: d }: { data: CharWikiData }) {
  const g = d.gsData;
  const title = { wiki: '角色资料', talent: '天赋详解', cons: '命之座' }[d.mode];

  return (
    <Page
      kind={'wiki ' + d.mode}
      title={d.name}
      tag={title}
      meta={[d.element, d.weaponType, '★'.repeat(d.rarity)].join(' · ')}
      hero={<Face name={d.name} src={d.faceImg} star={d.rarity} />}
    >
      {d.mode === 'wiki' && (
        <Section title={g?.title ?? title}>
          <div className='paper passport'>
            <div>
              <strong>{d.name}</strong>
              <small>{d.abbr}</small>
            </div>
            <div>
              {[
                ['所属', g?.allegiance],
                ['生日', g?.birthday],
                ['命之座', g?.astro],
                ['中文配音', g?.cncv],
                ['日文配音', g?.jpcv]
              ].map(([k, val]) => (
                <div key={k} className='row'>
                  {k}
                  <b>{val ?? '—'}</b>
                </div>
              ))}
            </div>
          </div>
          {g?.desc && <blockquote>{clean(g.desc)}</blockquote>}
        </Section>
      )}
      {d.mode === 'talent' && g && (
        <>
          <Lore title='战斗天赋' items={g.talents} />
          <Lore title='固有天赋' items={g.passives} />
        </>
      )}
      {d.mode === 'cons' && g && <Lore title={g.astro || title} items={g.constellations} />}
      {!g && d.mode !== 'wiki' && <Empty>暂无收录详情</Empty>}
    </Page>
  );
}
