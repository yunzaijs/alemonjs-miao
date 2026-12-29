import React from 'react';
import { Page, Section, Metrics, Face } from './CardKit';
import type { DamageInspection, VersionComparison } from '@src/model/miao/damageIndex';
import type { DamageReport } from '@src/model/miao/damage';
import type { ProfileAvatar } from '@src/model/miao/enka';
const pct = (n: number) => (n * 100).toFixed(1) + '%';

export default function DamageCard({
  data: { uid, avatar: a, report: d, snapshot, inspection: detail, comparison, aidView, ranks, gains }
}: {
  data: {
    uid: string;
    aidView?: boolean;
    gains?: ReturnType<typeof import('@src/model/miao/rankGains').rankGains>;
    ranks?: ReturnType<typeof import('@src/model/miao/gearChange').coneRanks>;
    snapshot?: string;
    inspection?: DamageInspection;
    comparison?: VersionComparison;
    avatar: ProfileAvatar;
    report: DamageReport;
  };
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
  const protection = d.ice ?? d.dragon ?? d.matrix ?? d.debuff ?? d.destruction;
  const versions = comparison?.rows.filter((x, i) => (detail ? detail.index === i + 1 : x.base !== x.enhanced)) ?? [];
  const baseSupport = comparison?.enhanced ? comparison.otherSupport : d.support;
  const upgraded = comparison?.enhanced ? d.support : comparison?.otherSupport;
  const percent = (value?: number) => (value === undefined ? '—' : '+' + Number((value * 100).toFixed(2)) + '%');
  const stats = d.burn ?? d.dance;
  const max = Math.max(1, ...d.rows.map(x => x.expected));
  const labels = rail ? { a: '普攻', e: '战技', q: '终结技' } : { a: '普攻', e: '战技', q: '爆发' };

  return (
    <Page
      game={d.game}
      uid={uid}
      title={
        a.name +
        (aidView
          ? d.matrix
            ? ' · 减伤与回复'
            : d.dragon || d.shield || d.ice
              ? ' · 护盾'
              : ' · 辅助效果'
          : d.aid && !detail
            ? ' · 辅助与伤害'
            : d.matrix && !detail
              ? ' · 穷观阵'
              : (d.shield || d.dragon) && !detail
                ? ' · 护盾与伤害'
                : d.support || d.yukong
                  ? ' · 辅助与伤害'
                  : d.heals.length && !detail
                    ? ' · 治疗与伤害'
                    : ' · 伤害估算')
      }
      tag={snapshot ?? (d.stance || (d.team ? '队伍模拟' : '静态面板'))}
      kind='damage'
      meta={['Lv.' + a.level, d.stance.includes('星魂') ? '星魂 ' + a.cons : '', a.weapon?.name].filter(Boolean).join(' · ')}
      hero={<Face src={a.icon} game={d.game} name={a.name} star={a.rarity} />}
    >
      <Metrics
        items={[
          ...(d.hpOnly || d.rows.some(x => x.hpRatio) ? [['生命上限', Math.floor(d.hp)] as [string, number]] : []),
          ...(d.defOnly || d.shield ? [['防御力', Number(d.def.toFixed(2))] as [string, number]] : []),
          ...(a.id === 1511 ? [['欢愉基数', d.joyBase] as [string, number]] : []),
          ...(!d.hpOnly && !d.defOnly && a.id !== 1511 ? [['攻击力', Math.floor(d.atk)] as [string, number]] : []),
          ['暴击率', pct(d.crit)],
          ['暴击伤害', pct(d.cd)]
        ]}
      />
      {d.shield && !detail && (
        <Section title='护盾效果' extra={d.shield.bonus ? '套装护盾量 +' + Math.round(d.shield.bonus * 100) + '%' : '单个目标 · 未计套装加成'}>
          <div style={{ ...panel, display: 'flex', alignItems: 'center', gap: 16, padding: '18px 22px' }}>
            <div style={{ flex: 1 }}>
              <b style={{ fontSize: 23 }}>
                {d.shield.title} · Lv.{d.shield.lv}
              </b>
              <div style={{ fontSize: 19, marginTop: 6 }}>
                防御 {d.shield.ratio}% + {d.shield.fixed}
              </div>
            </div>
            {(
              [
                ['单次护盾', d.shield.value],
                ['叠加上限', d.shield.cap]
              ] as const
            ).map(
              ([label, value]) => value !== undefined && (
                  <div key={label} style={{ textAlign: 'right', minWidth: 110 }}>
                    <div style={{ fontSize: 18 }}>{label}</div>
                    <b style={{ fontSize: 30, color: gold }}>{value.toLocaleString()}</b>
                  </div>
                )
            )}
          </div>
          {d.shield.bingo && (
            <div style={{ ...panel, marginTop: 8, padding: '16px 22px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <b style={{ fontSize: 22, flex: 1 }}>宾果！ · 追击补盾</b>
                <span style={{ fontSize: 19 }}>
                  每人 <b style={{ color: gold, fontSize: 25 }}>{d.shield.bingo.each}</b>
                </span>
                <span style={{ fontSize: 19 }}>
                  最低盾合计 <b style={{ color: gold, fontSize: 25 }}>{d.shield.bingo.lowest}</b>
                </span>
              </div>
              <div style={{ fontSize: 18, marginTop: 6 }}>每份为防御 7.2% + 96，最低盾目标额外一份，受叠加上限限制。</div>
            </div>
          )}
        </Section>
      )}
      {protection && !detail && protection.lines.length > 0 && (
        <Section title={protection.title} extra={protection.extra}>
          <div style={{ ...panel, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 10, padding: 16 }}>
            {protection.lines.map((x, i) => (
              <div
                key={x.label}
                style={{
                  gridColumn: i === protection.lines.length - 1 && i % 2 === 0 ? '1 / -1' : undefined,
                  background: '#fff',
                  padding: '14px 20px',
                  borderLeft: '5px solid #c1a575'
                }}
              >
                <div style={{ fontSize: 21, color: '#514c48' }}>{x.label}</div>
                <b style={{ fontSize: 32, color: gold }}>{x.value}</b>
              </div>
            ))}
          </div>
        </Section>
      )}
      {!!d.dragon?.attacks.length && !detail && (
        <Section title='同袍附伤' extra={(d.comrade ? '指定攻击 ' : '假设攻击 ') + d.dragon.comrade + ' · 减伤前基础值'}>
          <div style={{ ...panel, padding: '12px 22px' }}>
            {d.dragon.attacks.map(x => (
              <div key={x.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', fontSize: 24 }}>
                <span>{x.label}</span>
                <b style={{ color: gold }}>{x.value}</b>
              </div>
            ))}
          </div>
        </Section>
      )}
      {d.aid && !detail && (
        <Section title='辅助效果' extra='按当前技能等级'>
          <div style={{ ...panel, padding: '12px 18px' }}>
            {d.aid.effects.map((effect, i) => (
              <div
                key={effect.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderTop: i ? '1px dashed #c9c6bc' : 'none',
                  padding: '14px 12px',
                  fontSize: 23
                }}
              >
                <span>{effect.label}</span>
                <b style={{ fontSize: 28, color: gold }}>{effect.value}</b>
              </div>
            ))}
          </div>
        </Section>
      )}
      {stats && (
        <Section
          title={d.burn ? '完全燃烧' : (d.dance?.title ?? '超击破')}
          extra={!d.burn ? '击破特攻 · 条件结算' : d.burn.active ? (d.burn.next ? '下档门槛 ' + pct(d.burn.next) : '已达最高转化档') : '未确认自限装甲'}
        >
          <div style={{ ...panel, padding: 14 }}>
            <div style={{ display: 'flex', background: '#262425', color: 'white', borderRadius: 6, padding: '13px 0' }}>
              {[
                ['面板', pct(stats.effect)],
                ...(d.burn
                  ? [
                      ['过载核心', percent(d.burn.core)],
                      ['偏时迸发', percent(d.burn.shift)]
                    ]
                  : d.dance?.bonus
                    ? [[d.dance.title === '共舞者' ? '六魂' : d.dance.title, percent(d.dance.bonus)]]
                    : []),
                ...(stats.sets?.planar ? [['饰品', percent(stats.planar)]] : []),
                ['击破特攻', pct(stats.total)]
              ].map(([label, value]) => (
                <div key={label} style={{ flex: 1, textAlign: 'center', fontSize: 18 }}>
                  <b style={{ display: 'block', fontSize: 25, color: '#ffd481' }}>{value}</b>
                  {label}
                </div>
              ))}
            </div>
            {stats.sets && (
              <div style={{ marginTop: 10, padding: '5px 14px', background: '#ffffffb0', fontSize: 19, lineHeight: 1.8 }}>
                {stats.sets.planarName && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{stats.sets.planarName} · 2 件</span>
                    <b style={{ color: gold }}>击破特攻 {percent(stats.planar)}</b>
                  </div>
                )}
                {stats.sets.cavalry && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>荡除蠹灾的铁骑 · 4 件</span>
                    <b style={{ color: gold }}>
                      超击破无视防御 {stats.previousIgnore !== stats.ignore ? pct(stats.previousIgnore) + ' → ' : ''}
                      {pct(stats.ignore)}
                    </b>
                  </div>
                )}
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, marginTop: 12 }}>
              {d.burn ? (
                <>
                  <span>{d.burn.before !== stats.total ? '光锥生效前 ' + pct(d.burn.before) : '自限装甲'}</span>
                  <b style={{ color: gold }}>
                    超击破转化 {d.burn.previous !== d.burn.scale ? pct(d.burn.previous) + ' → ' : ''}
                    {pct(d.burn.scale)}
                  </b>
                </>
              ) : (
                <>
                  <span>{d.dance?.title === '共舞者' ? '天赋追击 · ' : ''}超击破倍率</span>
                  <b style={{ color: gold }}>{stats.scale === undefined ? '缺少天赋等级' : pct(stats.scale)}</b>
                </>
              )}
            </div>
          </div>
        </Section>
      )}
      {d.weakness && d.weakness.rows.length > 0 && !detail && (
        <Section title='弱点击破' extra='不暴击 · 与直伤分列'>
          <div style={{ ...panel, padding: '14px 18px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: '#242328',
                padding: '12px 18px',
                borderRadius: 6,
                color: 'white',
                fontSize: 20
              }}
            >
              <span>
                击破特攻 <b style={{ color: '#ffd481' }}>{pct(d.weakness.total)}</b>
              </span>
              <span>
                {d.weakness.sets?.planarName ?? '饰品条件'} {percent(d.weakness.planar)}
              </span>
              {d.weakness.sets?.cavalry && <span>铁骑无视防御 {pct(d.weakness.ignore)}</span>}
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1.5fr repeat(' + d.weakness.targets.length + ', 1fr)',
                gap: '1px',
                marginTop: 12,
                fontSize: 20,
                textAlign: 'center'
              }}
            >
              {['伤害来源', ...d.weakness.targets.map(n => '韧性 ' + n)].map(t => (
                <b key={t} style={{ padding: 10, color: '#75624e' }}>
                  {t}
                </b>
              ))}
              {d.weakness.rows.map((r, index) => (
                <React.Fragment key={r.label}>
                  <span style={{ background: 'white', padding: '14px 0' }}>{r.label}</span>
                  {r.amounts.map((v, i) => (
                    <b key={i} style={{ background: 'white', padding: '14px 0', color: gold }}>
                      {v.toLocaleString('en-US')}
                      {d.weakBase && v !== d.weakBase.rows[index]?.amounts[i] && (
                        <small style={{ display: 'block', marginTop: 4, fontWeight: 400, color: '#6f655e' }}>
                          原 {d.weakBase.rows[index]?.amounts[i].toLocaleString('en-US')}
                        </small>
                      )}
                    </b>
                  ))}
                </React.Fragment>
              ))}
              {d.weakTotals && (
                <>
                  <b style={{ padding: '14px 0' }}>{a.id === 1301 ? '含强化普攻直伤期望' : '含终结技直伤期望'}</b>
                  {d.weakTotals.map((total, i) => (
                    <b key={i} style={{ padding: '14px 0' }}>
                      {total.toLocaleString('en-US')}
                    </b>
                  ))}
                </>
              )}
            </div>
            <div style={{ fontSize: 17, marginTop: 12, color: '#686561' }}>
              按敌方韧性上限分别估算，1 单位为标准普攻削韧量。各列不相加。
              {a.id === 1317 && a.studyTraces?.includes('海鸣') ? '海鸣只取实际削韧量，不随韧性上限变化。' : ''}
            </div>
          </div>
        </Section>
      )}
      {versions.length > 0 && comparison && (
        <Section title='版本对照' extra={d.heals.length ? '同一面板 · 单次回复' : '同一面板 · 单次期望'}>
          <div style={{ ...panel, padding: '12px 18px' }}>
            {[
              ['技能', '基础版', '强化版', '变化'],
              ...versions.map(x => [
                x.title,
                x.base?.toLocaleString('en-US') ?? '—',
                x.enhanced?.toLocaleString('en-US') ?? '—',
                x.enhanced === undefined
                  ? '仅基础'
                  : x.base === undefined
                    ? '新增'
                    : x.base === 0
                      ? '—'
                      : (x.enhanced >= x.base ? '+' : '') + pct(x.enhanced / x.base - 1)
              ])
            ].map((row, i) => (
              <div
                key={i}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2.2fr 1fr 1fr 1fr',
                  fontSize: i ? 21 : 18,
                  color: i ? '#29282b' : '#69645e',
                  borderTop: i ? '1px solid #dedbd6' : 'none',
                  lineHeight: 1.9
                }}
              >
                {row.map((value, j) => (
                  <span
                    key={j}
                    style={{
                      textAlign: j ? 'right' : 'left',
                      fontWeight: j === 3 || j === (comparison.enhanced ? 2 : 1) ? 700 : 400,
                      color: j === 3 ? gold : undefined
                    }}
                  >
                    {value}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </Section>
      )}
      {d.yukong && !detail && (
        <Section title='鸣弦号令' extra='持有 2 层 · 全队生效'>
          <div style={{ ...panel, padding: '16px 22px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', textAlign: 'center' }}>
              {[
                ['战技 · 攻击力', percent(d.yukong.attack)],
                ['终结技 · 暴击率', percent(d.yukong.rate)],
                ['终结技 · 暴击伤害', percent(d.yukong.cd)]
              ].map(([label, value]) => (
                <div key={label}>
                  <div style={{ fontSize: 20 }}>{label}</div>
                  <b style={{ color: gold, fontSize: 32 }}>{value}</b>
                </div>
              ))}
            </div>
            <div style={{ fontSize: 18, color: '#626b77', marginTop: 14 }}>施放终结技时需持有号令。我方回合结束消耗 1 层，驭空施放战技当回合除外。</div>
          </div>
        </Section>
      )}
      {d.support && baseSupport && upgraded && (
        <Section title='辅助效果' extra='按天赋满层估算'>
          <div style={{ ...panel, padding: '12px 18px' }}>
            {[
              ['技能', '基础版', '强化版'],
              ['梦游鱼 · 暴伤', percent(baseSupport.crit) + ' / 1 回合', percent(upgraded.crit) + ' / 2 回合'],
              ['队友行动提前', '50%', '50%'],
              ['天赋满层', baseSupport.stacks + ' 层 · ' + baseSupport.label, upgraded.stacks + ' 层 · ' + upgraded.label],
              ['常态', percent(baseSupport.normal), percent(upgraded.normal)],
              ['谜诡期间', percent(baseSupport.ult), percent(upgraded.ult)],
              ['终结技回复', baseSupport.points ? baseSupport.points + ' 战技点' : '—', upgraded.points ? upgraded.points + ' 战技点' : '—']
            ].map((row, i) => (
              <div
                key={i}
                style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr 1.3fr', lineHeight: 2, fontSize: 21, borderTop: i ? '1px solid #dad8d5' : 'none' }}
              >
                {row.map((label, j) => (
                  <span
                    key={j}
                    style={{
                      fontWeight: j === (comparison?.enhanced ? 2 : 1) ? 700 : 400,
                      color: j === (comparison?.enhanced ? 2 : 1) ? gold : undefined,
                      textAlign: j ? 'right' : 'left'
                    }}
                  >
                    {label}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </Section>
      )}
      {(!!d.harmony?.length || !!d.elation?.length) && !detail && (
        <Section title={d.elation ? '欢愉技测算' : '同谐光锥'} extra={a.weapon ? a.weapon.name + ' · 叠影 ' + a.weapon.affix : ''}>
          <div style={{ ...panel, padding: '8px 22px' }}>
            {(d.elation ?? d.harmony ?? []).map((effect, i) => (
              <div
                key={effect.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderTop: i ? '1px dashed #c9c6bc' : 'none',
                  padding: '11px 0',
                  fontSize: 22
                }}
              >
                <span>{effect.label}</span>
                <b style={{ fontSize: 26, color: gold }}>{effect.value}</b>
              </div>
            ))}
          </div>
        </Section>
      )}
      {!!gains?.length && (
        <Section title={rail ? '星魂效果 · 固定技能等级' : '命座加级 · 仅天赋等级'} extra='期望伤害'>
          <div style={panel}>
            {gains.map(r => (
              <div key={r.index} style={{ padding: '12px 0' }}>
                <b>{r.title}</b>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(' + r.levels.length + ',1fr)', marginTop: 8 }}>
                  {r.hits.map((v, i) => (
                    <div key={i} style={{ textAlign: 'center', background: i % 2 ? '#fff' : '#eee3ce', padding: '8px 0', fontSize: 17 }}>
                      <div>
                        {r.levels[i]}
                        {rail ? '魂' : '命'}
                      </div>
                      <b>{v ?? '—'}</b>
                      <div style={{ fontSize: 15, color: '#75592e' }}>
                        {v === null || !r.hits[0] ? '—' : !i ? '基准' : ((v / r.hits[0] - 1) * 100).toFixed(1) + '%'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div style={{ fontSize: 17, paddingBottom: 10 }}>
              {rail
                ? '固定当前面板与技能等级，仅比较已建模的星魂效果。横线表示该条件不可比。'
                : '以展示柜基础天赋为准，只模拟三命、五命的等级提升，不含其他命座效果。'}
            </div>
          </div>
        </Section>
      )}
      {!!ranks?.length && (
        <Section title='光锥叠影 · 期望伤害' extra={'当前叠影 ' + a.weapon?.affix}>
          <div style={panel}>
            {ranks.map(r => (
              <div key={r.index} style={{ padding: '12px 0' }}>
                <b>{r.title}</b>
                <div style={{ display: 'flex', marginTop: 8 }}>
                  {r.hits.map((hit, i) => (
                    <div key={i} style={{ flex: 1, textAlign: 'center', padding: '8px 0', background: i + 1 === a.weapon?.affix ? '#efdfbd' : '#fff' }}>
                      <div style={{ fontSize: 17 }}>叠{'一二三四五'[i]}</div>
                      <b style={{ fontSize: 21 }}>{hit}</b>
                      <div style={{ fontSize: 16, color: '#735727' }}>{!i ? '基准' : r.hits[0] ? ((hit / r.hits[0] - 1) * 100).toFixed(1) + '%' : '—'}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div style={{ fontSize: 17, paddingBottom: 10 }}>同等级光锥，增幅相对叠一。仅列当前条件下期望伤害有变化的技能。</div>
          </div>
        </Section>
      )}
      {!!d.coneEffects.length && !detail && (
        <Section title='光锥效果' extra={a.weapon?.name}>
          <div style={{ ...panel, display: 'flex', justifyContent: 'space-between', padding: '18px 22px' }}>
            {d.coneEffects.map(x => (
              <span key={x.label}>
                {x.label} <b style={{ color: gold, fontSize: 26 }}>{x.value}</b>
              </span>
            ))}
          </div>
        </Section>
      )}
      {d.heals.length > 0 && !detail && (
        <Section title='治疗效果' extra='单个目标 · 每次回复'>
          <div style={{ ...panel, padding: '10px 18px' }}>
            {d.heals.map((h, i) => (
              <div key={h.title} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 0', borderTop: i ? '1px solid #d6d5d4' : '' }}>
                <b style={{ fontSize: 21 }}>{h.title}</b>
                <span style={{ fontSize: 18, color: gold }}>{h.lv ? 'Lv.' + h.lv : a.id === 1409 || a.id === 1222 || a.id === 1105 ? '星魂' : '行迹'}</span>
                <span style={{ flex: 1, fontSize: 19 }}>{h.formula}</span>
                <b style={{ color: '#237366', fontSize: 28 }}>+{h.value.toLocaleString('en-US')}</b>
              </div>
            ))}
          </div>
        </Section>
      )}
      {!!d.notes.length && (
        <Section
          title={d.team ? '队伍模拟 · ' + d.team : '战斗状态'}
          extra={
            aidView
              ? protection || d.shield
                ? '技能条件'
                : '未计星魂'
              : a.id === 1214
                ? '按技能区分目标韧性'
                : rail
                  ? '已击破目标'
                  : !d.butterfly
                    ? '单次命中'
                    : d.stance.startsWith('低血')
                      ? '生命值 49% · 开启战技'
                      : '生命值高于 50%'
          }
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
      {!aidView && d.rows.length > 0 && (
        <Section title='技能伤害' extra={d.rows.some(x => x.dot) ? '单个目标 · 仅直伤与追击计暴击' : '单个目标 · 按暴击率加权'}>
          <div style={panel}>
            {d.rows.map((x, i) => {
              if (detail && detail.index !== i + 1) {
                return null;
              }
              const totals = d.totals.filter(t => t.index === i + 1);
              const reference = d.coneMode ? x.baseline : x.solo;

              return (
                <div key={i} style={{ borderTop: i && !detail ? '1px solid #d8d4cd' : '', padding: '15px 0' }}>
                  {x.masterHit && (!!detail || !d.rows[i - 1]?.masterHit) && (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 14,
                        padding: '10px 15px',
                        background: '#25232a',
                        color: '#ffda91'
                      }}
                    >
                      <b>✦ 师父 · {d.master}</b>
                      <span style={{ fontSize: 18 }}>附加伤害单独列出</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
                    <b style={{ fontSize: 18, color: gold, background: '#ffffffbd', padding: '4px 9px', borderRadius: 5 }}>
                      {!snapshot && <>{i + 1} · </>}
                      {x.trigger ? '来源 · ' : ''}
                      {x.memoLabel
                        ? x.memoLabel + ' Lv.' + x.lv
                        : x.masterHit
                          ? '附伤 Lv.' + x.lv
                          : a.id === 1224 && x.soulOnly
                            ? '星魂追击'
                            : x.soulOnly && x.slot === 't' && x.additional
                              ? '附加伤害'
                              : (a.id === 1201 && x.soulOnly
                                  ? '追击'
                                  : x.slot === 't'
                                    ? a.id === 1512
                                      ? '忆灵技'
                                      : a.id === 1510
                                        ? '助战技'
                                        : x.dot || x.additional
                                          ? '天赋'
                                          : '追击'
                                    : labels[x.slot]) +
                                ' Lv.' +
                                x.lv}
                    </b>
                    <b style={{ fontSize: 22, flex: 1 }}>{x.title}</b>
                    {!x.dot && (x.critDamage > d.cd || x.hitRate > d.crit) && (
                      <span style={{ fontSize: 17, color: gold, whiteSpace: 'nowrap' }}>
                        {x.hitRate > d.crit ? '暴击 ' + Number((x.hitRate * 100).toFixed(1)) + '% ' : ''}
                        {x.critDamage > d.cd ? '暴伤 ' + Number((x.critDamage * 100).toFixed(1)) + '%' : ''}
                      </span>
                    )}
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
                      {!!x.defExtra && <b>光锥基础伤害 +{Math.round(x.defExtra)} · </b>}
                      {x.defRatio
                        ? '攻击 ' + x.atkRatio + '% + 防御 ' + x.defRatio + '%'
                        : d.defOnly
                          ? '防御 ' + x.ratio + '%'
                          : d.accumulated && x.memoPet
                            ? '累计治疗 ' + x.hpRatio + '%'
                            : x.hpRatio
                              ? (x.atkRatio ? '攻击 ' + x.atkRatio + '% + ' : '') + '生命 ' + x.hpRatio + '%'
                              : (x.contributions ? '自身倍率 ' : '倍率 ') + x.ratio + '%'}
                    </span>

                    {d.reaction && <span>无反应期望 {x.baseline}</span>}
                    <span>
                      {a.id === 1511 ? '欢愉度' : x.contributions ? '自身增伤' : '增伤'} {pct(x.bonus)}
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
                  {x.trueDamage !== undefined && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', background: '#fff9', padding: '9px 14px', fontSize: 19, marginTop: 9 }}>
                      <span>
                        {a.id === 1415
                          ? '结界真伤 · 已计入期望'
                          : [8007, 8008].includes(a.id)
                            ? '声援真伤 · 已计入期望'
                            : a.id === 1403
                              ? '一魂结界真伤 · 已计入期望'
                              : a.id === 1408
                                ? '六魂真伤 · 已计入期望'
                                : '记录真伤 · 不暴击'}
                      </span>
                      <b style={{ color: gold }}>{x.trueDamage.toLocaleString('en-US')}</b>
                    </div>
                  )}
                  {x.superBreak !== undefined && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', background: '#fff9', padding: '9px 14px', fontSize: 19, marginTop: 9 }}>
                      <span>
                        直伤期望 <b>{(x.expected - x.superBreak).toLocaleString('en-US')}</b>
                      </span>
                      <span>
                        超击破 · 不暴击 <b style={{ color: gold }}>{x.superBreak.toLocaleString('en-US')}</b>
                      </span>
                    </div>
                  )}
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
                  {!detail &&
                    totals.map(total => (
                      <div
                        key={total.title}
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
                    ))}
                </div>
              );
            })}
          </div>
        </Section>
      )}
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
      {!aidView && (
        <Section
          title='计算条件'
          extra={'目标 Lv.' + d.level + ' · 抗性 ' + pct(d.resist) + (d.debuff?.ultPen ? ' · 终结技期间 ' + pct(d.resist - d.debuff.ultPen) : '')}
        >
          <div style={{ ...panel, fontSize: 20, lineHeight: 1.65, padding: 16 }}>
            {d.rows.some(x => x.effectiveDefense !== d.defense) ? '基础防御乘区 ' : '防御乘区 '}
            {pct(d.defense)}。
            {d.coneMode
              ? '光锥条件为模拟假设。对照值含面板常驻属性，保留相同角色状态。'
              : d.stance
                ? '按未触发临时增益的面板计算，仅叠加上方列出的状态。'
                : rail
                  ? a.id === 1214
                    ? '满削韧与已击破两种情形分列。'
                    : '已击破目标，仅计上方列出的战斗增益。'
                  : '静态攻击力，未计附魔与战技转换。'}
            {d.team
              ? rail
                ? '队友使用各自等级和属性。合计按未取整值计算，不含自然结算。'
                : '抗性乘区 ' + pct(d.resistFactor) + '。仅模拟所列队友效果，不计共鸣、附着频率或队友装备。'
              : d.reaction
                ? '单次命中，无反应期望保留相同增伤。不计附着频率与队友增益。'
                : rail
                  ? d.weakness
                    ? '直伤不含击破，合计行另列。'
                    : '不计队友增益与击破伤害。'
                  : '不计命座追加等级、反应与队伍增益。'}
          </div>
        </Section>
      )}
    </Page>
  );
}
