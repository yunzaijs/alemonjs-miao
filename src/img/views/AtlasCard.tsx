import React from 'react';
import type { GsCharacterData } from '@src/model/miao/gsData.js';
import type { SrCharacterData } from '@src/model/miao/srData.js';
import { Page, Section, Face, clean } from './CardKit.js';
import { growAttrName, ELEM_CN, WEAPON_CN } from '@src/model/miao/gsData.js';
export interface AtlasCardData {
  name: string;
  game: 'gs' | 'sr';
  materialIcons?: Record<string, string>;
  training?: { id: string; name: string; num: number; extra?: number; icon?: string }[][];
  section?: '全行迹材料' | '养成材料' | '星魂' | '行迹' | '培养材料';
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
}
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
      {d.training && (
        <>
          {['晋阶与周本', '行迹材料', '常规掉落'].map((title, i) => {
            const groups = d.training!;
            const materials = i === 0 ? [...groups[0], ...groups[3], ...groups[4]] : groups[i === 1 ? 2 : 1];

            return (
              <Section key={title} title={title} extra={i ? '低阶 → 高阶' : d.section === '全行迹材料' ? '含额外能力与属性节点' : '不含额外能力与属性节点'}>
                <div className='paper' style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 14 }}>
                  {materials.map(x => (
                    <div key={x.id} style={{ textAlign: 'center', padding: '8px 0' }}>
                      {x.icon ? (
                        <img style={{ width: 66, height: 66, margin: '0 auto 6px', objectFit: 'contain' }} src={x.icon} />
                      ) : (
                        <div style={{ height: 66, lineHeight: '66px', marginBottom: 6, color: '#a68b60', fontSize: 30 }}>◇</div>
                      )}
                      <div style={{ fontSize: 18, lineHeight: 1.5 }}>{x.name}</div>
                      <b style={{ fontSize: 30, color: '#956626' }}>×{x.num}</b>
                      {d.section === '全行迹材料' && <div style={{ fontSize: 16, color: '#675c50' }}>{x.extra ? '其中解锁 ×' + x.extra : '仅晋阶'}</div>}
                    </div>
                  ))}
                </div>
              </Section>
            );
          })}
          <div style={{ fontSize: 17, color: '#625b55', marginTop: 18 }}>含角色晋阶材料，无需重复相加。未计经验、信用点和背包库存。</div>
        </>
      )}
      {(!d.section || d.section === '培养材料') && (!!g || !!s) && (
        <Section title={s ? '角色晋阶材料' : '培养材料'} extra={s ? '各阶段合计' : undefined}>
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
                    {d.materialIcons?.[m] ? <img src={d.materialIcons[m]} /> : <b>◇</b>}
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
            <Lore
              title='行迹'
              items={s.skills.map(x => ({ name: x.name, icon: x.icon, desc: x.simple_desc ? [x.simple_desc] : [], label: x.type_text + ' Lv.' + x.max_level }))}
            />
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
              {x.desc.map((p, j) => {
                const lines = clean(p).split('\n');

                if (!lines.some(line => line.includes(' · 欢愉万相★'))) {
                  return <p key={j}>{clean(p)}</p>;
                }

                return lines.map((line, k) => {
                  const end = line.indexOf('：');

                  return end > 0 && line.includes(' · 欢愉万相★') ? (
                    <div key={j + '-' + k} style={{ marginTop: 14 }}>
                      <small>{line.slice(0, end)}</small>
                      <p>{line.slice(end + 1)}</p>
                    </div>
                  ) : (
                    <p key={j + '-' + k}>{line}</p>
                  );
                });
              })}
              {x.tableNames?.length ? <small>{x.tableNames.map(clean).join(' · ')}</small> : null}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
