import React from 'react';
import { Page, Section, Metrics, Face } from './CardKit';
import type { DamageInspection } from '@src/model/miao/damageIndex';
import type { DamageReport } from '@src/model/miao/damage';
import type { ProfileAvatar } from '@src/model/miao/enka';
const pct = (n: number) => (n * 100).toFixed(1) + '%';

export default function DamageCard({
  data: { uid, avatar: a, report: d, snapshot, inspection: detail }
}: {
  data: { uid: string; snapshot?: string; inspection?: DamageInspection; avatar: ProfileAvatar; report: DamageReport };
}) {
  const rail = d.game === 'sr',
    gold = rail ? '#a36b19' : '#916b42';
  const panel = {
    padding: '8px 18px',
    borderRadius: rail ? 3 : 15,
    border: rail ? '2px dashed #c3c5c8' : '4px double #dbccb6',
    background: rail ? '#f1f2f4' : '#f7f2ea',
    color: '#394557'
  };
  const max = Math.max(1, ...d.rows.map(x => x.expected));
  const labels = rail ? { a: '普攻', e: '战技', q: '终结技' } : { a: '普攻', e: '战技', q: '爆发' };

  return (
    <Page
      game={d.game}
      uid={uid}
      title={a.name + ' · 伤害估算'}
      tag={snapshot ?? (d.stance || (d.team ? '队伍模拟' : '静态面板'))}
      kind='damage'
      meta={['Lv.' + a.level, a.weapon?.name].filter(Boolean).join(' · ')}
      hero={<Face src={a.icon} game={d.game} name={a.name} star={a.rarity} />}
    >
      <Metrics
        items={[
          ['攻击力', Math.floor(d.atk)],
          ['暴击率', pct(d.crit)],
          ['暴击伤害', pct(d.cd)]
        ]}
      />
      {!!d.notes.length && (
        <Section
          title={d.team ? '队伍模拟 · ' + d.team : '战斗状态'}
          extra={rail ? '已击破目标' : !d.butterfly ? '单次命中' : d.stance.startsWith('低血') ? '生命值 49% · 开启战技' : '生命值高于 50%'}
        >
          <div style={{ ...panel, fontSize: 20, lineHeight: 1.8, padding: 16 }}>
            {d.ampTotals && (
              <div style={{ display: 'flex', background: '#272627', color: 'white', borderRadius: 7, padding: '10px 0', marginBottom: 12 }}>
                {(
                  [
                    ['普通直伤', d.ampTotals.direct],
                    ['终结技直伤', d.ampTotals.ultimate],
                    ['持续与引爆', d.ampTotals.dot]
                  ] as const
                ).map(([label, value]) => (
                  <div key={label} style={{ flex: 1, textAlign: 'center', borderRight: '1px solid #ffffff30' }}>
                    <b style={{ display: 'block', fontSize: 26, color: '#ffcf77', lineHeight: 1.2 }}>+{pct(value)}</b>
                    {label}易伤
                  </div>
                ))}
              </div>
            )}
            {d.allies?.length > 0 && (
              <div style={{ background: '#ffffffcc', padding: '6px 14px', marginBottom: 10 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', fontSize: 18, color: '#766448', textAlign: 'right' }}>
                  <b style={{ textAlign: 'left' }}>状态来源</b>
                  <span>攻击力</span>
                  <span>引爆基数</span>
                </div>
                {d.allies.map(a => (
                  <div key={a.label} style={{ borderTop: '1px solid #ddd', padding: '5px 0' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', textAlign: 'right', fontWeight: 700 }}>
                      <span style={{ textAlign: 'left' }}>
                        {a.label} · Lv.{a.level}
                      </span>
                      <span>{Math.round(a.atk)}</span>
                      <span style={{ color: gold }}>{Math.round(a.value)}</span>
                    </div>
                    {a.amp && <div style={{ fontSize: 18, lineHeight: 1.5, color: '#645133' }}>{a.amp.label}</div>}
                  </div>
                ))}
              </div>
            )}
            {d.notes.map(note => (
              <div key={note}>
                <span style={{ color: gold }}>✦ </span>
                {note}
              </div>
            ))}
          </div>
        </Section>
      )}
      <Section title='技能伤害' extra={d.rows.some(x => x.dot) ? '单个目标 · 仅直伤与追击计暴击' : '单个目标 · 按暴击率加权'}>
        <div style={panel}>
          {d.rows.map((x, i) => {
            if (detail && detail.index !== i + 1) {
              return null;
            }
            const total = d.totals.find(t => t.index === i + 1);
            const reference = d.coneMode ? x.baseline : x.solo;

            return (
              <div key={i} style={{ borderTop: i && !detail ? '1px solid #d8d4cd' : '', padding: '15px 0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
                  <b style={{ fontSize: 18, color: gold, background: '#ffffffbd', padding: '4px 9px', borderRadius: 5 }}>
                    {!snapshot && <>{i + 1} · </>}
                    {x.trigger ? '来源 · ' : ''}
                    {x.slot === 't' ? (x.dot ? '天赋' : '追击') : labels[x.slot]} Lv.{x.lv}
                  </b>
                  <b style={{ fontSize: 22, flex: 1 }}>{x.title}</b>
                  {!x.dot && x.critDamage > d.cd && <span style={{ fontSize: 18, color: gold }}>暴伤 {pct(x.critDamage)}</span>}
                  {x.hitRate > d.crit && <span style={{ fontSize: 18, color: gold }}>暴击率 {pct(x.hitRate)}</span>}
                  <span style={{ fontSize: 18 }}>期望</span>
                  <b style={{ fontSize: 29, color: gold }}>{x.expected.toLocaleString('en-US')}</b>
                </div>
                {(d.team || d.coneMode) && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, color: gold, fontSize: 20 }}>
                    <span>
                      {d.coneMode ? '未计光锥增益' : '无队友期望'} {reference.toLocaleString('en-US')}
                    </span>
                    {x.expected === reference ? (
                      <b>期望不变</b>
                    ) : (
                      <b>
                        提升 {(x.expected - reference).toLocaleString('en-US')}
                        {reference > 0 ? ' · +' + pct((x.expected - reference) / reference) : ''}
                      </b>
                    )}
                  </div>
                )}
                <div style={{ background: '#dddbd7', height: 7, borderRadius: 5, margin: '10px 0' }}>
                  <div style={{ height: 7, borderRadius: 5, width: (x.expected / max) * 100 + '%', background: rail ? '#efb54c' : '#c49e6d' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 14, rowGap: 7, fontSize: 19, color: '#626b77' }}>
                  <span>
                    {x.contributions ? '自身倍率' : '倍率'} {x.ratio}%
                  </span>

                  {d.reaction && <span>无反应期望 {x.baseline}</span>}
                  <span>
                    {x.contributions ? '自身增伤' : '增伤'} {pct(x.bonus)}
                  </span>
                  {x.vulnerability > 0 && <span>易伤 {pct(x.vulnerability)}</span>}
                  {x.effectiveDefense !== d.defense && <span>防御乘区 {pct(x.effectiveDefense)}</span>}
                  {x.dot ? (
                    <>
                      {x.trigger && <span>{x.trigger}</span>}
                      <b style={{ color: gold }}>不暴击</b>
                    </>
                  ) : (
                    <>
                      <span>未暴击 {x.normal}</span>
                      <span>暴击 {x.critical}</span>
                    </>
                  )}
                </div>
                {x.contributions && (
                  <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                    {x.contributions.map(a => (
                      <div key={a.name} style={{ flex: 1, textAlign: 'center', background: '#ffffffbb', fontSize: 18, padding: '9px 4px', color: '#515663' }}>
                        {a.name}
                        <b style={{ display: 'block', fontSize: 22, color: gold }}>{a.amount.toLocaleString('en-US')}</b>
                      </div>
                    ))}
                  </div>
                )}
                {total && !detail && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginTop: 12,
                      background: '#fff9ea',
                      padding: '10px 14px',
                      color: '#82561e',
                      fontSize: 20
                    }}
                  >
                    <span>{total.title}</span>
                    <b>期望 {total.expected.toLocaleString('en-US')}</b>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Section>
      {detail && (
        <Section title='词条替换' extra={'第 ' + detail.index + ' 项 · ' + detail.skill.title}>
          <div style={{ ...panel, padding: 18 }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(' + (detail.attrs.length + 1) + ',minmax(0,1fr))',
                textAlign: 'center',
                alignItems: 'stretch',
                gap: 5,
                fontSize: 19
              }}
            >
              <b style={{ alignSelf: 'center', color: gold }}>减 ↓ 加 →</b>
              {detail.attrs.map(x => (
                <b key={x.key}>
                  {x.label}
                  <div style={{ fontSize: 16, color: '#646974' }}>
                    +{Number(x.step.toFixed(4))}
                    {x.flat ? '' : '%'}
                  </div>
                </b>
              ))}
              {detail.matrix.map((row, i) => (
                <React.Fragment key={detail.attrs[i].key}>
                  <b style={{ alignSelf: 'center' }}>{detail.attrs[i].label}</b>
                  {row.map((cell, j) => {
                    const delta = cell?.delta ?? 0;
                    const best = detail.best && detail.best.delta === delta;

                    return (
                      <div
                        key={j}
                        style={{ background: best ? '#f7e2b2' : cell ? '#ffffffbc' : '#00000005', padding: '9px 0', borderRadius: 4, lineHeight: 1.3 }}
                      >
                        {cell ? (
                          <>
                            <b>{cell.expected.toLocaleString('en-US')}</b>
                            <div style={{ fontSize: 17, color: delta > 0 ? '#267456' : delta < 0 ? '#ae4843' : '#717885' }}>
                              {delta > 0 ? '+' : ''}
                              {delta.toLocaleString('en-US')}
                            </div>
                          </>
                        ) : (
                          <span style={{ lineHeight: '46px', color: '#969696' }}>—</span>
                        )}
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
            <div style={{ marginTop: 15, fontWeight: 700, fontSize: 21, color: gold }}>
              {detail.best ? '最高收益 · ' : ''}
              {detail.summary}
            </div>
            <div style={{ marginTop: 6, fontSize: 17, lineHeight: 1.6 }}>
              每行减一档，每列加一档。上方为替换后期望，下方为变化量。按最高档词条估算，不校验实际装备能否替换。
            </div>
          </div>
        </Section>
      )}
      <Section title='计算条件' extra={'目标 Lv.' + d.level + ' · 抗性 ' + pct(d.resist)}>
        <div style={{ ...panel, fontSize: 20, lineHeight: 1.65, padding: 16 }}>
          {d.rows.some(x => x.effectiveDefense !== d.defense) ? '基础防御乘区 ' : '防御乘区 '}
          {pct(d.defense)}。
          {d.coneMode
            ? '光锥条件为模拟假设。对照值含面板常驻属性，保留相同角色状态。'
            : d.stance
              ? '按未触发临时增益的面板计算，仅叠加上方列出的状态。'
              : rail
                ? '已击破目标，未计天赋增幅。'
                : '静态攻击力，未计附魔与战技转换。'}
          {d.team
            ? rail
              ? '队友使用各自等级和属性。合计按未取整值计算，不含自然结算。'
              : '抗性乘区 ' + pct(d.resistFactor) + '。仅模拟所列队友效果，不计共鸣、附着频率或队友装备。'
            : d.reaction
              ? '单次命中，无反应期望保留相同增伤。不计附着频率与队友增益。'
              : rail
                ? '不计队友增益与击破伤害。'
                : '不计命座追加等级、反应与队伍增益。'}
        </div>
      </Section>
    </Page>
  );
}
