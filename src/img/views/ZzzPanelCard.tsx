import React from 'react';
import { Page, Section, Metrics } from './CardKit';
import { panelSkills, type Panel, type AgentRow, type estimate } from '@src/model/miao/zzzPanel';
import type { diskReport } from '@src/model/miao/zzzDisk';
type Data = {
  scores?: ReturnType<typeof diskReport>;
  uid: string;
  isPublic?: boolean;
  title: string;
  kind: string;
  page: number;
  pages: number;
  agents: (AgentRow & { icon: string })[];
  panel?: Panel;
  diskIcons?: Record<string, string | undefined>;
  weaponIcon: string;
  hits: ReturnType<typeof estimate>['result'];
  note: string;
  version: string;
};
const gold = '#ffe100';
const box = { background: '#303133', borderRadius: 15, padding: '14px 18px', color: '#fafafa', fontSize: 22 };
const row = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 };
const grid = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 };
const stats = (arr: Panel['properties']) => arr.map(x => x.name + ' ' + x.value).join(' ');

function icon(src: string, size = 82) {
  return src.startsWith('data:image/') ? (
    <img
      src={src}
      style={{ width: size, height: size, verticalAlign: 'middle', marginRight: 6, objectFit: 'contain', borderRadius: 12, background: '#191a1c' }}
    />
  ) : null;
}
export default function ZzzPanelCard({ data: d }: { data: Data }) {
  const p = d.panel,
    damage = d.kind.endsWith('伤害'),
    disks = d.kind === '驱动盘';

  return (
    <Page
      game='zzz'
      kind='challenges'
      title={d.title}
      tag={d.page + ' / ' + d.pages}
      meta={(d.isPublic ? 'Enka 公开展柜 · UID ' : 'UID ') + d.uid + ' · ' + (p ? p.camp : d.isPublic ? '展示角色' : '我的代理人')}
      footer={
        d.scores
          ? '社区评分 · 每盘最高 55 分 · 词条次数 × 权重 · 缺项不评总等级'
          : d.kind === '满层伤害'
            ? '普通形态 · 同级弱点非失衡 · 单项冰伤，未含异常与未列出的增益'
            : damage && d.kind !== '伤害'
              ? '同级弱点模拟 · 缺失穿透按 0 · 不含角色被动、增伤和队伍效果'
              : d.isPublic
                ? damage
                  ? '公开数据估算 · 不含增伤、敌方防抗、失衡与战斗增益'
                  : 'Enka 公开数据 · 装备与属性为估算值，仅计常驻二件套效果'
                : damage
                  ? '面板攻击力 × 单项倍率 · 不含增伤、敌方防抗、失衡与战斗增益'
                  : '米游社 · 当前登录角色'
      }
    >
      {!p && (
        <Section
          title={d.kind === '展柜' ? '展示中的代理人' : '面板列表'}
          extra={d.isPublic ? '发送 /绝区零公开角色名面板 ' + d.uid : '发送 /绝区零角色名面板'}
        >
          <div style={grid}>
            {d.agents.map(a => (
              <div key={a.id} style={{ ...box, ...row, justifyContent: 'flex-start' }}>
                {icon(a.icon)}
                <div>
                  <b style={{ fontSize: 26 }}>{a.name}</b>
                  <div style={{ color: gold, fontSize: 20 }}>
                    Lv.{a.level || '—'} 影画 {a.rank || '—'}
                  </div>
                  <div style={{ fontSize: 18, color: '#ccc' }}>{a.camp}</div>
                </div>
              </div>
            ))}
          </div>
          {!d.agents.length && <div style={box}>当前没有可展示的代理人</div>}
        </Section>
      )}
      {p && (
        <>
          <div style={{ ...box, ...row, marginTop: 16, borderLeft: '7px solid ' + gold }}>
            {icon(d.agents[0].icon)}
            <div style={{ flex: 1 }}>
              <b style={{ fontSize: 28 }}>{p.full || p.name}</b>
              <div style={{ color: gold }}>
                Lv.{p.level || '—'} 影画 {p.rank || '—'}
              </div>
            </div>
            {icon(d.weaponIcon)}
            <div>
              <b>{p.weapon?.name ?? '暂无音擎信息'}</b>
              {p.weapon && (
                <div style={{ color: gold }}>
                  Lv.{p.weapon.level || '—'} {p.weapon.star || '—'} 星
                </div>
              )}
            </div>
          </div>
          {d.scores ? (
            <>
              <Metrics
                items={[
                  [d.scores.valid === 6 ? '总分' : '有效盘小计', d.scores.valid ? d.scores.sum.toFixed(1) : '—'],
                  ['有效盘', d.scores.valid + ' / 6'],
                  ['总评级', d.scores.grade]
                ]}
              />
              <Section title='驱动盘评分' extra={d.scores.key}>
                {d.scores.rows.map(({ slot, disk, score }) => (
                  <div key={slot} style={{ ...box, marginBottom: 10, borderLeft: '5px solid ' + (score ? gold : '#777') }}>
                    <div style={row}>
                      <b>
                        <span style={{ color: gold }}>0{slot} </span>
                        {disk && d.diskIcons?.[disk.name] && icon(d.diskIcons[disk.name]!, 34)}
                        {disk?.name ?? '暂无驱动盘'}
                      </b>
                      <b style={{ color: gold }}>{score ? score.score.toFixed(1) + ' / 55  ·  ' + score.grade : disk ? '资料不足' : '—'}</b>
                    </div>
                    {disk && (
                      <div style={{ ...row, fontSize: 20, color: '#ccc' }}>
                        <span>
                          +{disk.level} · {stats(disk.main)}
                        </span>
                        <span>{score ? '有效词条 ' + score.count.toFixed(2) : ''}</span>
                      </div>
                    )}
                    {score && (
                      <div style={{ ...grid, fontSize: 19, marginTop: 8, gap: 6 }}>
                        {score.detail.map((t, i) => (
                          <div key={i} style={{ ...row, padding: '4px 9px', background: '#202124', borderRadius: 6, color: t.w ? '#fafafa' : '#aaa' }}>
                            <span>
                              {t.name} {t.value}
                            </span>
                            <b>
                              {t.n} × {t.w}
                            </b>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </Section>
            </>
          ) : damage ? (
            <>
              <Metrics items={['攻击力', '暴击率', '暴击伤害'].map(n => [n, p.properties.find(x => x.name === n)?.value ?? '—'])} />
              <Section title={d.kind === '满层伤害' ? '满层冰伤模拟' : d.kind === '伤害' ? '直伤估算' : '同级目标模拟'} extra={'基础倍率版 ' + d.version}>
                {d.note && <div style={box}>{d.note}</div>}
                {d.hits.map((h, i) => (
                  <div key={i} style={{ ...box, marginBottom: 8 }}>
                    <div style={{ ...row, fontSize: 19, color: '#cacbcc' }}>
                      <span>{h.section}</span>
                      <span>
                        {h.label} {h.rate}
                      </span>
                    </div>
                    <b>{h.title}</b>
                    <div style={{ ...row, marginTop: 6 }}>
                      <span>未暴击 {h.base}</span>
                      <span>暴击 {h.crit}</span>
                      <b style={{ color: gold }}>期望 {h.mean}</b>
                    </div>
                  </div>
                ))}
              </Section>
            </>
          ) : (
            <>
              {!disks && (
                <>
                  <Section title='基础属性'>
                    <div style={grid}>
                      {p.properties.map(x => (
                        <div style={{ ...box, ...row }} key={x.name}>
                          <span>{x.name}</span>
                          <b style={{ color: gold }}>{x.value}</b>
                        </div>
                      ))}
                    </div>
                    {!p.properties.length && <div style={box}>暂无属性数据</div>}
                  </Section>
                  <Section title='技能等级'>
                    <div style={{ ...box, ...row }}>
                      {panelSkills(p).map(x => (
                        <div style={{ textAlign: 'center', fontSize: 19 }} key={x.name}>
                          {x.name}
                          <div style={{ color: gold, fontSize: 28 }}>{x.level || '—'}</div>
                        </div>
                      ))}
                    </div>
                  </Section>
                </>
              )}
              <Section title='驱动盘' extra={p.disks.length + ' / 6'}>
                <div style={{ ...grid, gridTemplateColumns: disks ? '1fr' : '1fr 1fr' }}>
                  {[1, 2, 3, 4, 5, 6].map(n => {
                    const item = p.disks.find(x => Number(x.slot) === n);

                    return (
                      <div style={box} key={n}>
                        <div style={row}>
                          <b>
                            <span style={{ color: gold }}>0{n} </span>
                            {item && d.diskIcons?.[item.name] && icon(d.diskIcons[item.name]!, 34)}
                            {item?.name ?? '暂无数据'}
                          </b>
                          {item && <span>+{item.level || '—'}</span>}
                        </div>
                        {item && <div style={{ color: gold, fontSize: 20 }}>{stats(item.main)}</div>}
                        {item && disks && <div style={{ color: '#ccc', fontSize: 19, marginTop: 5 }}>{stats(item.subs)}</div>}
                      </div>
                    );
                  })}
                </div>
              </Section>
            </>
          )}
        </>
      )}
    </Page>
  );
}
