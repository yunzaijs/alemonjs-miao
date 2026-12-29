import React from 'react';
import { Page, Section, Metrics, Face, Empty } from './CardKit';
import type { personalMaterials } from '@src/model/miao/personalMaterials';
export default function PersonalMaterials({ data: d }: { data: ReturnType<typeof personalMaterials> & { day: string } }) {
  return (
    <Page
      game='gs'
      title={'我的' + d.day + '素材'}
      tag={d.label + ' · 秘境'}
      kind='materials'
      meta={'国服 04:00 换日 · 第 ' + d.page + ' / ' + d.pages + ' 页'}
      footer='按角色天赋和未满级装备匹配，仅供刷取参考，未扣除背包库存。'
    >
      <Metrics
        items={[
          ['适用角色', d.characters],
          ['已装备武器', d.equipped],
          ['开放秘境', d.domains]
        ]}
      />
      {!d.groups.length && <Empty>当日暂无匹配的角色或武器材料</Empty>}
      {d.groups.map((g, i) => (
        <Section key={i} title={g.domain} extra={g.weapon ? '武器突破' : '天赋培养'}>
          <div className='paper' style={{ display: 'flex', alignItems: 'center', gap: 18, padding: 18 }}>
            <div style={{ width: 156, textAlign: 'center', fontSize: 20, color: '#926a43', fontWeight: 700 }}>
              {g.icon ? <img width={78} height={78} style={{ display: 'block', margin: '0 auto 6px' }} src={g.icon} /> : <div style={{ fontSize: 34 }}>✦</div>}
              {g.name}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', flex: 1, borderLeft: '1px solid #cfba98', paddingLeft: 9 }}>
              {g.members.map(a => (
                <div key={a.name} style={{ textAlign: 'center', fontSize: 18 }}>
                  <Face name={a.name} game='gs' src={a.icon} star={a.rarity} mark={g.weapon ? a.weapon.level : a.level} />
                  <div style={{ marginTop: 6, fontWeight: 700 }}>{a.name}</div>
                  {g.weapon && <div style={{ fontSize: 16, color: '#916d48' }}>{a.weapon.name}</div>}
                </div>
              ))}
            </div>
          </div>
        </Section>
      ))}
    </Page>
  );
}
