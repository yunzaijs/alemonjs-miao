import React from 'react';
import HTML from './HTML.js';

type FrameProps = { game: 'hyg'; title: string; caption: string; children: React.ReactNode };
function LocalFrame({ title, caption, children }: FrameProps) {
  return (
    <HTML game='hyg' style={{ margin: 0, width: 760 }}>
      <div style={{ padding: 32, background: 'linear-gradient(135deg,#184e59,#5eb6a0)', textAlign: 'left', color: 'white' }}>
        <div style={{ fontSize: 22 }}>星布谷地 · {caption}</div>
        <div style={{ fontSize: 40, fontWeight: 800, margin: '12px 0 24px' }}>{title}</div>
        <div style={{ borderRadius: 24, background: '#fffdf5', padding: 22, color: '#224e50' }}>{children}</div>
      </div>
    </HTML>
  );
}
export const planetGuide = [
  {
    title: '个人成长',
    note: '手动保存，最多保留 60 次，连续 90 天未更新后过期。',
    items: [
      ['/星布保存快照', '仅保存到个人记录'],
      ['/星布成长记录', '最近 10 次快照'],
      ['/星布成长对比', '与上次快照对比'],
      ['/星布周报', '与 7 天前的快照对比']
    ]
  },
  {
    title: '群内排行',
    note: '主动提交后，群内可见游戏昵称和六项指标。仅展示近 30 天的提交。',
    items: [
      ['/星布提交排名', '公开到当前群'],
      ['/星布退出排名', '移除本群记录'],
      ['/星布房屋排名', '房屋评分'],
      ['/星布露卡树排名', '露卡树等级'],
      ['/星布收藏排名', '收藏完成率'],
      ['/星布图鉴排名', '图鉴收集数量'],
      ['/星布居邻排名', '居邻数量'],
      ['/星布入住排名', '入住天数']
    ]
  }
];
export default function PlanetReport({
  data: { title, lines, Frame = LocalFrame }
}: {
  data: { title: string; lines: string[]; Frame?: React.ComponentType<FrameProps> };
}) {
  const guide = title === '喵喵帮助';
  const comparison = (title === '成长对比' || title === '周报') && lines.length > 2;

  return (
    <Frame game='hyg' title={guide ? '成长与排行' : title} caption={guide ? '喵喵指令手册' : '喵喵 · ' + (title.includes('排') ? '群内排行' : '个人记录')}>
      {guide ? (
        planetGuide.map(g => (
          <React.Fragment key={g.title}>
            <h2>{g.title}</h2>
            <div className='box'>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {g.items.map(([command, desc]) => (
                  <div className='guideEntry' key={command} style={{ borderRadius: 16, background: 'white' }}>
                    <b style={{ fontSize: 23, color: '#22776d' }}>{command}</b>
                    <small>{desc}</small>
                  </div>
                ))}
              </div>
              <div style={{ margin: '14px 5px 0', fontSize: 20, lineHeight: 1.5, color: '#46685a' }}>{g.note}</div>
            </div>
          </React.Fragment>
        ))
      ) : (
        <>
          {comparison && (
            <>
              <h2 style={{ overflowWrap: 'anywhere' }}>{lines[0]}</h2>
              <div style={{ fontSize: 21, color: '#537369', marginBottom: 16 }}>{lines[1]}</div>
            </>
          )}
          <div className='box'>
            {lines.slice(comparison ? 2 : 0).map((line, i) => {
              const parts = comparison ? line.split('　') : [];

              return (
                <div
                  key={i}
                  style={{
                    padding: '16px 12px',
                    borderTop: i ? '1px solid #d2e8db' : undefined,
                    fontSize: 23,
                    lineHeight: 1.5,
                    overflowWrap: 'anywhere',
                    ...(comparison ? { display: 'grid', gridTemplateColumns: '124px 1fr auto', alignItems: 'center' } : {})
                  }}
                >
                  {comparison ? (
                    <>
                      <strong>{parts[0]}</strong>
                      <span>{parts[1]}</span>
                      <b style={{ color: parts[2]?.startsWith('-') ? '#a64c34' : '#22776d' }}>{parts[2]}</b>
                    </>
                  ) : (
                    line
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </Frame>
  );
}
