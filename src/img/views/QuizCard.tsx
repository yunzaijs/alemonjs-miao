import React from 'react';
import { Page, Section } from './CardKit';
import { rules, type QuizView } from '@src/model/miao/quiz';
export default function QuizCard({ data: d, faces = [], visual }: { data: QuizView; visual?: string; faces?: (string | undefined)[] }) {
  const rail = d.game === 'sr',
    help = d.status === '帮助';
  const gold = rail ? '#af7014' : '#906842';
  const panel = {
    background: rail ? '#f1f2f4' : '#f7f2ea',
    border: rail ? '2px dashed #c7c9cd' : '4px double #ddceb6',
    borderRadius: rail ? 4 : 15,
    color: '#354053',
    padding: 23
  };

  return (
    <Page
      game={d.game}
      kind='trivia'
      title={help ? '猜角色 · 玩法说明' : d.mode}
      tag={d.status}
      meta={help ? '角色资料库 · 选择题与情报推理' : d.answer ? '本题已结束' : '出图时剩余 ' + d.seconds + ' 秒 · 单选'}
    >
      {help ? (
        <Section title='答题规则' extra='原神 / 星穹铁道'>
          <div style={{ ...panel, fontSize: 23, lineHeight: 1.6 }}>
            {rules.map((x, i) => (
              <div key={i} style={{ display: 'flex', gap: 16, padding: '12px 0' }}>
                <b style={{ color: gold, flexShrink: 0, whiteSpace: 'nowrap' }}>{String(i + 1).padStart(2, '0')}</b>
                {x}
              </div>
            ))}
          </div>
        </Section>
      ) : (
        <>
          {d.puzzle && visual && (
            <div style={{ ...panel, padding: 10, marginBottom: 16 }}>
              {d.answer ? (
                <img src={visual} alt='' style={{ display: 'block', width: '100%', borderRadius: 9 }} />
              ) : (
                <div
                  style={{
                    height: 366,
                    borderRadius: 9,
                    backgroundImage: 'url(' + visual + ')',
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: ([290, 200, 145][d.hints?.length ?? 0] ?? 145) + '% auto',
                    backgroundPosition: d.puzzle.x + '% ' + d.puzzle.y + '%'
                  }}
                />
              )}
            </div>
          )}
          <div style={{ ...panel, textAlign: 'center', padding: '36px 26px', fontSize: 31, fontWeight: 700, lineHeight: 1.5, overflowWrap: 'anywhere' }}>
            {d.filter && <div style={{ color: gold, fontSize: 21, marginBottom: 12 }}>题库 · {d.filter}</div>}
            {d.topic && <div style={{ fontSize: 19, fontWeight: 600, letterSpacing: 4, color: gold, marginBottom: 12 }}>✦ {d.topic} ✦</div>}
            {visual && !d.puzzle && (
              <img
                src={visual}
                width={155}
                height={155}
                style={{
                  display: 'block',
                  margin: '0 auto 14px',
                  objectFit: 'contain',
                  background: '#eee1ca',
                  border: '5px double #ccb38c',
                  borderRadius: '50%'
                }}
              />
            )}
            {d.portrait && !visual ? '请选择「' + d.portrait + '」对应的名称。' : d.clue}
            {d.feedback && <div style={{ fontSize: 22, color: '#a34d37', marginTop: 14 }}>{d.feedback}</div>}
          </div>
          <Section title={d.answer ? d.status : d.portrait ? '选择名称' : '选择角色'} extra={d.answer ? '答案 · ' + d.answer : '点击消息下方的字母作答'}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 14 }}>
              {d.options.map((x, i) => (
                <div
                  key={i}
                  style={{
                    ...panel,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 17,
                    background: d.answer === x ? '#ffe4a2' : d.wrong === x ? '#f9e1da' : panel.background
                  }}
                >
                  <b style={{ color: gold, fontSize: 31 }}>{'ABCDEF'[i]}</b>
                  {faces[i] && (
                    <img
                      src={faces[i]}
                      alt=''
                      width={62}
                      height={62}
                      style={{ borderRadius: rail ? 10 : '50%', background: rail ? '#dcdce1' : '#ecdfc8', objectFit: 'cover' }}
                    />
                  )}
                  <strong style={{ fontSize: 25, overflowWrap: 'anywhere' }}>{x}</strong>
                </div>
              ))}
            </div>
          </Section>
          {d.hint && (
            <Section title={d.answer ? '角色资料' : '线索'} extra={d.hints ? d.hints.length + ' / ' + d.totalHints : undefined}>
              <div style={{ ...panel, fontSize: 24, lineHeight: 1.5 }}>
                {d.hints
                  ? d.hints.map((hint, i) => (
                      <div key={i} style={{ display: 'flex', gap: 18, padding: '6px 0', fontWeight: i === d.hints!.length - 1 ? 700 : 400 }}>
                        <b style={{ color: gold }}>{String(i + 1).padStart(2, '0')}</b>
                        {hint}
                      </div>
                    ))
                  : d.hint}
              </div>
            </Section>
          )}
        </>
      )}
    </Page>
  );
}
