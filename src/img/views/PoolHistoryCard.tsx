import React from 'react';
import { Page, Section, Face } from './CardKit';
import type { HistoryView } from '@src/model/miao/poolHistory';
export default function PoolHistoryCard({ data: d, faces = {} }: { data: HistoryView; faces?: Record<string, string | undefined> }) {
  const rail = d.game === 'sr';
  const gold = rail ? '#966318' : '#91663d';
  const panel = {
    background: rail ? '#f4f5f7' : '#f8f3eb',
    border: rail ? '2px dashed #cbccd1' : '4px double #dfcfb6',
    borderRadius: rail ? 5 : 14,
    color: '#354053',
    padding: '16px 20px',
    marginBottom: 16
  };
  const tag = rail ? '跃迁档案' : '祈愿档案';

  return (
    <Page game={d.game} kind='trivia' title={d.title} tag={tag} meta={'社区档案 · ' + d.scope + ' 版本 · 北京时间'}>
      {d.shown.length ? (
        <Section title={'收录 ' + d.total + ' 期'} extra={d.label}>
          {d.status && <div style={{ fontSize: 21, color: gold, marginBottom: 16, fontWeight: 600 }}>{d.status}</div>}
          {d.shown.map(({ row: r, groups }) => (
            <div style={panel} key={r.from + String(r.mix)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <b style={{ background: rail ? '#30333b' : '#65523f', color: '#ffe8b7', fontSize: 23, padding: '6px 14px', borderRadius: rail ? 3 : 8 }}>
                  {r.version} {r.half}
                </b>
                <b style={{ color: gold, fontSize: 20 }}>{r.mix ? '集录祈愿' : rail ? '活动跃迁' : '活动祈愿'}</b>
                <span style={{ marginLeft: 'auto', fontSize: 19 }}>
                  {r.from.slice(0, 10)} 至 {r.to.slice(0, 10)}
                </span>
              </div>
              {groups.map(g => (
                <div key={g.key} style={{ display: 'flex', alignItems: 'flex-start', gap: 15, borderTop: '1px solid #d6cec0', padding: '12px 0 6px' }}>
                  <b style={{ color: g.key.endsWith('5') ? gold : '#765a98', fontSize: 20, width: 88, flexShrink: 0 }}>{g.label}</b>
                  {g.key === 'char5' && d.full ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', flex: 1, gap: 8 }}>
                      {g.names.map(name => (
                        <div key={name} style={{ textAlign: 'center', background: name === d.item ? '#ffe4a3' : '#ffffff99', borderRadius: 8, padding: 8 }}>
                          <Face game={d.game} name={name} src={faces[name]} square={rail} />
                          <div style={{ fontSize: 20, fontWeight: 700, marginTop: 5, overflowWrap: 'anywhere' }}>{name}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ flex: 1, fontSize: 21, lineHeight: 1.55, overflowWrap: 'anywhere' }}>
                      {g.names.map((n, i) => (
                        <React.Fragment key={n}>
                          {i > 0 ? '、' : ''}
                          <span style={{ background: n === d.item ? '#ffe0a0' : undefined, fontWeight: n === d.item ? 800 : 500 }}>{n}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </Section>
      ) : (
        <Section title={d.help ? '选择查询方式' : '没有匹配的卡池'} extra='本地档案'>
          {!d.help && <div style={{ ...panel, fontSize: 23 }}>{d.hint}</div>}
          {d.intro.map((cmd, i) => (
            <div key={cmd} style={{ ...panel, fontSize: 23, display: 'flex', gap: 28 }}>
              <b style={{ color: gold }}>{['浏览历史', '版本与半期', '角色记录', '装备详情'][i]}</b>
              {cmd}
            </div>
          ))}
        </Section>
      )}
      <div style={{ fontSize: 19, lineHeight: 1.6, color: '#687080' }}>
        每个半期单独记录{rail ? '' : '，集录祈愿另列'}。仅供历史查询，当期安排以游戏公告为准。
      </div>
    </Page>
  );
}
