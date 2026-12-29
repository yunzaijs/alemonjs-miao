import React from 'react';
import { Page, Section, Face } from './CardKit.js';
import type { laneTeams, matchTeams } from '@src/model/miao/abyssTeams.js';

interface Props {
  pairs: ReturnType<typeof matchTeams>;
  personal: boolean;
  icons: Record<string, string | undefined>;
  version: string;
  hard?: boolean;
  difficulty?: string;
}
export default function AbyssTeamsCard({ data: d }: { data: Props }) {
  return (
    <Page
      kind='abyss-teams'
      tag={d.hard ? (d.difficulty ?? '社区样本') : '深境螺旋 · 第十二层'}
      title={(d.personal ? '我的' : '热门') + (d.hard ? '幽境' : '深渊') + '配队'}
      meta={[d.version, d.personal ? (d.pairs[0]?.top.trained ? '按原始天赋与等级匹配' : '天赋或等级不全 · 按已知等级匹配') : ''].filter(Boolean).join(' · ')}
      footer={
        d.personal ? '普攻 / 战技 / 爆发 · 原始等级，未计圣遗物 · 提瓦特小助手' : '提瓦特小助手 · ' + (d.hard ? '三路' : '上下半') + '独立统计，组合供参考'
      }
    >
      {d.pairs.map((pair, i) => (
        <Section
          key={i}
          title={'方案 ' + ['一', '二', '三', '四'][i]}
          extra={d.personal ? '持有 ' + pair.ready + (d.hard ? ' / 12' : ' / 8') : d.hard ? '三路角色不重复' : '上下半角色不重复'}
        >
          <div style={{ background: '#f4efe7', border: '2px solid #dfd3bd', borderRadius: 16, padding: '0 16px' }}>
            {(pair.middle ? [pair.top, pair.middle, pair.bottom] : [pair.top, pair.bottom]).map((team, j) => (
              <div
                key={j}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '116px repeat(4,1fr)',
                  alignItems: 'center',
                  textAlign: 'center',
                  padding: '16px 0',
                  borderTop: j ? '1px solid #ded1ba' : ''
                }}
              >
                <div style={{ color: '#896742', fontSize: 18 }}>
                  <b style={{ display: 'block', color: '#404c62', fontSize: 26, marginBottom: 8 }}>
                    {d.hard ? ['第一路', '第二路', '第三路'][j] : j ? '下半' : '上半'}
                  </b>
                  {(j === 0 ? team.up : d.hard && j === 1 ? (team.mid ?? 0) : team.down).toLocaleString('zh-CN')} 次
                </div>
                <Members team={team} data={d} />
              </div>
            ))}
          </div>
        </Section>
      ))}
    </Page>
  );
}

type Line = Props['pairs'][number]['top'];
type Display = Pick<Props, 'icons' | 'personal'>;
function Members({ team, data: d }: { team: Line; data: Display }) {
  return (
    <>
      {team.members.map(r => (
        <div key={r.name} style={{ display: 'grid', justifyItems: 'center', gap: 6, fontSize: r.name.length > 5 ? 16 : 19, color: '#39465b' }}>
          <Face name={r.name} src={d.icons[r.name]} star={r.star} mark={d.personal && r.owned ? (r.level ? 'Lv.' + r.level : '已持有') : undefined} />
          <b>{r.name}</b>
          {d.personal && <span style={{ fontSize: 16, color: r.owned ? '#876745' : '#93989e' }}>{r.owned ? '武器 ' + (r.weaponLevel ?? '—') : '未持有'}</span>}
          {d.personal && (
            <span style={{ fontSize: 16, color: '#625642', whiteSpace: 'nowrap' }}>{r.owned ? (r.talents?.join(' / ') ?? '天赋未知') : '\u00a0'}</span>
          )}
        </div>
      ))}
    </>
  );
}

export function TeamLaneCard({
  data: d
}: {
  data: Display & { title: string; tag: string; caption: string; version: string; offset: number; teams: ReturnType<typeof laneTeams> };
}) {
  const method = d.personal ? (d.teams[0]?.trained ? '持有、原始天赋和等级' : '持有与已知等级') : '本路出场次数';

  return (
    <Page
      kind='abyss-teams'
      title={d.title}
      tag={d.tag}
      meta={[d.version, d.caption].filter(Boolean).join(' · ')}
      footer='提瓦特小助手 · 占比为本路次数除以该队各路总次数，仅展示四人队'
    >
      <Section title={d.personal ? '我的配队' : '热门配队'} extra={'按' + method + '排序'}>
        <div className='paper' style={{ padding: '0 16px' }}>
          {d.teams.map((team, i) => (
            <div
              key={i}
              style={{
                display: 'grid',
                gridTemplateColumns: '143px repeat(4,1fr)',
                alignItems: 'center',
                textAlign: 'center',
                padding: '18px 0',
                borderTop: i ? '1px solid #ded1ba' : ''
              }}
            >
              <div style={{ textAlign: 'left', color: '#886742', fontSize: 17 }}>
                <b style={{ fontSize: 18, display: 'block' }}>第 {d.offset + i + 1} 名</b>
                <div style={{ color: '#3d485d', fontSize: 28, fontWeight: 700, margin: '6px 0' }}>{team.count.toLocaleString('zh-CN')} 次</div>
                {d.personal && <div style={{ marginBottom: 4 }}>持有 {team.ready} / 4</div>}
                <div>占比 {((100 * team.count) / team.total).toFixed(1)}%</div>
              </div>
              <Members team={team} data={d} />
            </div>
          ))}
        </div>
      </Section>
    </Page>
  );
}
