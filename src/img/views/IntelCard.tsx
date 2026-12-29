import React from 'react';
import { Page, Section, Face } from './CardKit';
import type { QuizView } from '@src/model/miao/quiz';

const palette = {
  same: ['#dcf0e3', '#226642', '✓'],
  near: ['#fbe8c9', '#964e13', '≈'],
  different: ['#e7e9ed', '#535c69', '×'],
  unknown: ['#f2f1ef', '#6b6a69', '?']
};

export default function IntelCard({ data: d, faces = {} }: { data: QuizView; faces?: Record<string, string | undefined> }) {
  const t = d.intel!;
  const rail = d.game === 'sr';
  const accent = rail ? '#946012' : '#895e33';
  const panel = {
    padding: '16px 18px',
    background: rail ? '#f5f6f8' : '#faf6ee',
    border: rail ? '2px dashed #c7c9cd' : '4px double #deceb5',
    borderRadius: rail ? 4 : 15,
    color: '#354053'
  };
  const prefix = rail ? '/星铁' : '/原神';

  function row(entry: (typeof t.rows)[number], answer = false) {
    return (
      <div key={(answer ? 'target' : 'guess') + entry.name} style={{ ...panel, display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
        <div style={{ width: 118, textAlign: 'center', flexShrink: 0, fontSize: 19, fontWeight: 700, overflowWrap: 'anywhere' }}>
          <Face src={faces[entry.name]} game={d.game} name={entry.name} square={rail} />
          <div style={{ marginTop: 6 }}>{entry.name}</div>
        </div>
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(' + (rail ? 5 : 4) + ',minmax(0,1fr))', gap: 7 }}>
          {entry.cells.map(c => {
            const [background, color, mark] = palette[c.state];

            return (
              <div key={c.label} style={{ background, color, borderRadius: rail ? 3 : 9, textAlign: 'center', padding: '6px 3px', overflowWrap: 'anywhere' }}>
                <div style={{ fontSize: 16 }}>
                  {c.label} {answer ? '' : mark}
                </div>
                <b style={{ fontSize: 19 }}>
                  {c.value}
                  {c.arrow}
                </b>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <Page game={d.game} kind='trivia' title='情报猜角色' tag={d.status} meta={d.answer ? d.clue : '剩余 ' + d.seconds + ' 秒 · 最多 8 次'}>
      <Section
        title={d.answer ? '答案 · ' + d.answer : '推理记录'}
        extra={'已猜 ' + t.rows.length + ' / ' + t.limit + (d.answer ? '' : '　候选 ' + t.remaining + ' 人')}
      >
        {t.target && row(t.target, true)}
        <div style={{ ...panel, fontSize: 19, lineHeight: 1.65, marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
            {Object.values(palette).map(([background, color, mark], i) => (
              <span key={mark} style={{ background, color, padding: '2px 16px', borderRadius: 6 }}>
                {mark} {['相同', '接近', '不同', '未知'][i]}
              </span>
            ))}
          </div>
          <div style={{ marginTop: 9 }}>↑ 目标更晚 · ↓ 目标更早 · 首UP 取活动池首次记录，非上线时间</div>
          <div>接近表示同一或相邻大版本{rail ? '' : '，生日为同月或相邻月'}。</div>
        </div>
        {t.rows.filter(x => x.name !== t.target?.name).map(x => row(x))}
      </Section>
      {!d.answer && (
        <Section title={t.rows.length ? '下一次尝试' : '选择起始角色'} extra='也可输入其他角色名'>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 10 }}>
            {t.suggestions.map(name => (
              <div key={name} style={{ ...panel, textAlign: 'center', padding: '16px 8px' }}>
                <Face src={faces[name]} name={name} game={d.game} square={rail} />
                <div style={{ fontSize: 20, fontWeight: 700, marginTop: 7, overflowWrap: 'anywhere' }}>{name}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 20, fontSize: 21, color: accent }}>发送 {prefix}情报作答 角色名，或点击消息下方按钮</div>
        </Section>
      )}
    </Page>
  );
}
