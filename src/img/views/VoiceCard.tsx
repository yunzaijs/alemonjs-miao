import React from 'react';
import { Page, Section, Face } from './CardKit';
import type { VoiceReport } from '@src/model/miao/voice';
export default function VoiceCard({ data: d }: { data: VoiceReport & { icon?: string } }) {
  const rail = d.game === 'sr',
    gold = rail ? '#986213' : '#8d623a';
  const line = d.selected;
  const style = {
    background: rail ? '#f2f2f2' : '#f6f1e9',
    borderRadius: rail ? 4 : 17,
    border: rail ? '2px dashed #c8c5c2' : '4px double #dac9ae',
    color: '#39445a'
  };

  return (
    <Page
      game={d.game}
      kind='profiles'
      title={d.name + ' · 角色语音'}
      tag={line ? '语音详情' : '语音列表'}
      meta={[d.lang + '配', d.cv, '共 ' + d.total + ' 条'].filter(Boolean).join(' · ')}
      hero={<Face name={d.name} src={d.icon} game={d.game} star={d.star} />}
      footer={line ? '台词与配音来自米游社百科 · 通过消息按钮试听' : '选择编号查看台词和配音 · 米游社百科'}
    >
      {line ? (
        <Section title={line.title} extra={line.index + ' / ' + d.total}>
          <div style={{ ...style, padding: '21px 28px' }}>
            <div style={{ fontSize: 26, lineHeight: 1.75, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{line.text || '本条暂无文字资料'}</div>
            <div style={{ borderTop: '1px solid #d5c9b8', marginTop: 20, paddingTop: 15, color: gold, display: 'flex', alignItems: 'center', gap: 14 }}>
              <b style={{ fontSize: 21 }}>{line.links[d.lang] ? d.lang + '配可试听' : '暂无' + d.lang + '配音频'}</b>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 'auto', height: 28 }}>
                {Array.from({ length: 27 }, (_, i) => (
                  <span key={i} style={{ height: 5 + ((i * 17) % 23), width: 4, borderRadius: 4, background: rail ? '#d8ad56' : '#c8a172' }} />
                ))}
              </div>
            </div>
          </div>
        </Section>
      ) : (
        <Section title={d.term ? '检索结果 · ' + d.count + ' 条' : '语音目录'} extra={d.page + ' / ' + d.pages + ' 页'}>
          <div style={{ ...style, padding: '0 20px' }}>
            {d.rows.map((x, i) => (
              <div key={x.index} style={{ display: 'flex', alignItems: 'center', gap: 17, padding: '17px 0', borderTop: i ? '1px solid #d9d2c9' : '' }}>
                <b style={{ fontSize: 25, color: gold, width: 42 }}>{String(x.index).padStart(2, '0')}</b>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b style={{ fontSize: 24 }}>{x.title}</b>
                  <div style={{ fontSize: 19, color: '#686f7b', marginTop: 5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {x.text || '暂无文字资料'}
                  </div>
                </div>
                <b style={{ fontSize: 17, color: gold }}>{Object.keys(x.links).join(' ') || '文本'}</b>
              </div>
            ))}
          </div>
        </Section>
      )}
    </Page>
  );
}
