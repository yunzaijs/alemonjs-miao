import React from 'react';
import { Page, Section, Face } from './CardKit.js';
import type { Inventory } from '@src/model/miao/growthInventory';
import type { Growth } from '@src/model/miao/growth.js';
const num = (n: number) => n.toLocaleString('en-US');

export default function GrowthCard({
  data: d,
  inventory,
  face,
  example,
  mode,
  origin
}: {
  inventory?: Inventory;
  origin?: { personal: boolean; notice: string };
  mode?: 'talent' | 'character';
  data: Growth;
  face?: string;
  example: string;
}) {
  const sr = d.game === 'sr';

  return (
    <Page
      game={d.game}
      title={d.name}
      kind='growth'
      tag={origin?.personal ? '展示柜差额' : example ? '养成计算示例' : '养成计算'}
      meta={
        mode === 'talent'
          ? origin?.personal
            ? '天赋差额 · 当前等级 ' + d.from[0]
            : '仅计算天赋 · 假设已完成角色突破'
          : '角色等级  ' + d.from[0] + (d.promoted[0] ? '+' : '') + ' → ' + d.to[0] + (d.promoted[1] ? '+' : '')
      }
      hero={<Face game={d.game} name={d.name} src={face} />}
      footer='按整级计算 · 突破临界等级按技能所需最低阶段计'
    >
      <style>
        {
          '.growth .paper{padding:20px 24px}.growth .steps{display:flex;text-align:center;justify-content:space-around}.growth .steps>div{flex:1;border-left:1px solid #8883}.growth .steps>div:first-child{border:0}.growth .steps strong{display:block;font-size:26px;margin-top:6px}.growth .cost{display:flex;align-items:center;gap:12px;padding:8px 4px;border-bottom:1px solid #8882;font-size:22px}.growth .cost b{margin-left:auto;font-size:26px}.growth .cost img{width:46px;height:46px;object-fit:contain}.growth .note{font-size:19px;margin-top:12px;opacity:.8}.growth .cost:last-child{border:none}'
        }
      </style>
      <Section title='培养目标'>
        <div className='paper'>
          <div className='steps' style={d.labels.length > 6 ? { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', rowGap: 14 } : undefined}>
            {d.labels.map((l, i) => mode && (i === 1 || (i === 0 && mode === 'talent')) ? null : (
                <div key={l}>
                  {l}
                  <strong>
                    {d.from[i]}
                    {i === 0 && d.promoted[0] ? '+' : ''} → {d.to[i]}
                    {i === 0 && d.promoted[1] ? '+' : ''}
                  </strong>
                </div>
              )
            )}
          </div>
          {d.stageRange && <div className='note'>未指定技能等级，按起点与目标晋阶阶段的技能上限计算。</div>}
          {inventory?.status === 'unavailable' && <div className='note'>背包数据暂不可用，以下为总需求。</div>}
          {origin && <div className='note'>{origin.notice}</div>}
          {example && (
            <div className='note'>
              {example}
              <br />
              按上方顺序填写目标等级，或输入「当前等级 到 目标等级」。
            </div>
          )}
        </div>
      </Section>
      {inventory?.status === 'ok' && (
        <Section title='扣除背包后还需' extra='米游社 · 角色与天赋'>
          <div className='paper'>
            {inventory.rows.length ? (
              inventory.rows.map((row, i) => {
                const icon = d.rows.find(r => r.name === row.name)?.icon;

                return (
                  <div key={i} className='cost'>
                    {icon && <img src={icon} />}
                    {row.name}
                    <b>{num(row.count)}</b>
                  </div>
                );
              })
            ) : (
              <div className='note'>材料已备齐</div>
            )}
          </div>
        </Section>
      )}
      <Section
        title={
          inventory?.status === 'ok'
            ? mode === 'talent'
              ? '天赋总需求'
              : '突破与天赋总需求'
            : d.promotionOnly
              ? '角色晋阶'
              : sr
                ? '晋阶与行迹'
                : mode === 'talent'
                  ? '天赋升级'
                  : '突破与天赋'
        }
        extra={sr ? d.traceScope : '系列数量按低阶到高阶排列'}
      >
        <div className='paper'>
          {mode !== 'talent' && (!sr || d.exp > 0) && (
            <div className='cost'>
              角色经验<b>{num(d.exp)}</b>
            </div>
          )}
          <div className='cost'>
            {d.promotionOnly ? '晋阶信用点' : sr ? '晋阶与行迹信用点' : mode === 'talent' ? '天赋升级摩拉' : '升级、突破与天赋摩拉'}
            <b>{num(sr ? d.money : d.totalMora)}</b>
          </div>
          {!sr && d.exp > 0 && (
            <div className='cost'>
              大英雄的经验<b>约 {num(d.books)} 本</b>
            </div>
          )}
          {d.rows.map(x => (
            <div key={x.name} className='cost'>
              {x.icon && <img src={x.icon} />} {x.name}
              {x.series ? '系列' : ''}
              <b>{x.counts.join(' / ')}</b>
            </div>
          ))}
          <div className='note'>
            {inventory?.status === 'ok'
              ? '本栏为升级总需求，实际缺口见上方「扣除背包后还需」。'
              : mode === 'talent' && !origin?.personal
                ? '按三项天赋从 1 级起算，未扣除背包库存。'
                : sr
                  ? d.promotionOnly
                    ? '仅计晋阶费用，不含经验消耗的货币和行迹。'
                    : '未计额外能力、属性节点、经验消耗的货币及背包库存。'
                  : '按整级差额估算，未扣除背包库存。'}
          </div>
        </div>
      </Section>
      {!mode && (!sr || d.gear.some(Boolean)) && (
        <Section title={d.labels[1] + '经验'} extra='按星级任选一列'>
          <div className='paper steps'>
            {d.gear.map((v, i) => (
              <div key={i}>
                {i + 3} 星<strong>{num(v)}</strong>
              </div>
            ))}
          </div>
        </Section>
      )}
    </Page>
  );
}
