import React from 'react';
import type { GsCharacterData } from '@src/model/miao/gsData.js';
import type { SrCharacterData } from '@src/model/miao/srData.js';
import { Page, Section, Face, clean } from './CardKit.js';
import { growAttrName } from '@src/model/miao/gsData.js';
export interface AtlasCardData {
  name: string;
  game: 'gs' | 'sr';
  gameLabel: string;
  section?: '星魂' | '行迹' | '培养材料';
  element?: string;
  rarity?: number;
  weaponType?: string;
  faceImg?: string;
  /** SR 角色完整数据（从 cvs-plugin JSON 加载） */
  srData?: SrCharacterData;
  /** GS 角色完整数据（从 miao-plugin JSON 加载） */
  gsData?: GsCharacterData;
  /** SR 元素图标 */
  elementIcon?: string;
  /** SR 命途图标 */
  pathIcon?: string;
  /** SR 星星图标 */
  starIcon?: string;
}
const ELEM_CN: Record<string, string> = {
  pyro: '火',
  hydro: '水',
  anemo: '风',
  electro: '雷',
  dendro: '草',
  cryo: '冰',
  geo: '岩'
};

/** 武器类型中文映射 */
const WEAPON_CN: Record<string, string> = {
  sword: '单手剑',
  claymore: '双手剑',
  polearm: '长柄武器',
  bow: '弓',
  catalyst: '法器'
};

export default function AtlasCard({ data: d }: { data: AtlasCardData }) {
  const g = d.gsData,
    s = d.srData;
  const attrs = g
    ? [
        ['生命值', g.baseAttr.hp],
        ['攻击力', g.baseAttr.atk],
        ['防御力', g.baseAttr.def],
        [growAttrName(g.growAttr.key), g.growAttr.value + (g.growAttr.key === 'mastery' ? '' : '%')]
      ]
    : (s?.baseAttr.map(a => [a.name, a.num]) ?? []);
  const story = g ?? s;

  return (
    <Page
      game={d.game}
      kind='atlas'
      title={d.name}
      tag={d.section ?? '角色图鉴'}
      hero={<Face name={d.name} game={d.game} src={d.faceImg} star={d.rarity} />}
      meta={
        <>
          {d.elementIcon && <img src={d.elementIcon} />}
          {d.pathIcon && <img src={d.pathIcon} />}
          {[
            s && d.name.endsWith('Pro') && '基础形态资料',
            g?.title,
            s?.path,
            g ? ELEM_CN[g.elem] || g.elem : d.element,
            g ? WEAPON_CN[g.weapon] || g.weapon : d.weaponType
          ]
            .filter(Boolean)
            .join(' · ')}
          {'★'.repeat(d.rarity ?? s?.rarity ?? g?.star ?? 0)}
        </>
      }
    >
      {!d.section && story && (
        <div className='paper bio'>
          <p>{clean(story.desc)}</p>
          <div className='tags'>
            {[g?.allegiance, g?.birthday, g?.astro, story.cncv && '中配 ' + story.cncv, story.jpcv && '日配 ' + story.jpcv].filter(Boolean).map((x, i) => (
              <em key={i}>{x}</em>
            ))}
          </div>
        </div>
      )}
      {!d.section && !!attrs.length && (
        <Section title='基础属性'>
          <div className='attribute-table'>
            {attrs.map(([k, val], i) => (
              <div key={i}>
                <small>{k}</small>
                <b>{val}</b>
              </div>
            ))}
          </div>
        </Section>
      )}
      {(!d.section || d.section === '培养材料') && (!!g || !!s) && (
        <Section title='培养材料'>
          <div className='paper resources'>
            {s?.materials.map(m => (
              <div key={m.id}>
                {m.icon && <img src={m.icon} />}
                <span>{m.name}</span>
                <b>×{m.num}</b>
              </div>
            ))}
            {g &&
              Object.values(g.materials)
                .filter(Boolean)
                .map((m, i) => (
                  <div key={i}>
                    <b>◇</b>
                    {m}
                  </div>
                ))}
          </div>
        </Section>
      )}
      {g && (
        <>
          <Lore title='战斗天赋' items={g.talents} />
          <Lore title='固有天赋' items={g.passives} />
          <Lore title='命之座' items={g.constellations} />
        </>
      )}
      {s && (
        <>
          {(!d.section || d.section === '行迹') && (
            <Lore title='行迹' items={s.skills.map(x => ({ name: x.name, icon: x.icon, desc: [x.simple_desc], label: x.type_text + ' Lv.' + x.max_level }))} />
          )}
          {(!d.section || d.section === '星魂') && <Lore title='星魂' items={s.eidolons.map(x => ({ name: x.name, icon: x.icon, desc: [x.effect] }))} />}
        </>
      )}
    </Page>
  );
}
export function Lore({ title, items }: { title: string; items: { name: string; desc: string[]; icon?: string; label?: string; tableNames?: string[] }[] }) {
  if (!items.length) {
    return null;
  }

  return (
    <Section title={title}>
      <div className='paper lore'>
        {items.map((x, i) => (
          <div key={i}>
            <span>{x.icon ? <img src={x.icon} /> : String(i + 1).padStart(2, '0')}</span>
            <div>
              <div className='row'>
                <h3>{x.name}</h3>
                {x.label && <em>{x.label}</em>}
              </div>
              {x.desc.map((p, j) => (
                <p key={j}>{clean(p)}</p>
              ))}
              {x.tableNames?.length ? <small>{x.tableNames.map(clean).join(' · ')}</small> : null}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
