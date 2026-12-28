import React from 'react';
import type { CalendarActivity, CalendarData } from '@src/model/miao/calendar.js';
import { Page, Section, Empty } from './CardKit.js';

function Clock() {
  return (
    <svg className='clock' viewBox='0 0 20 20' width='17' height='17' stroke='currentColor' strokeWidth='1.8' fill='none'>
      <circle cx='10' cy='10' r='8' />
      <path d='M10 5v5h5' />
    </svg>
  );
}
export default function CalendarCard({ data: d }: { data: CalendarData }) {
  const sr = d.game === 'sr',
    z = d.game === 'zzz',
    rows = d.rows.flat();
  const pools = rows.filter(a => a.type === 'character' || a.type === 'weapon');
  const events = rows.filter(a => !pools.includes(a));
  const cell = (a: CalendarActivity, i: number) => (
    <div className={'event ' + (a.isActive ? 'ongoing' : 'later')} key={i}>
      <div className='pair'>
        {a.icon && <img src={a.icon} />}
        <div>
          <h3>{a.title}</h3>
          <small>{a.label}</small>
        </div>
      </div>
      <b>
        <Clock /> {a.remaining}
      </b>
    </div>
  );

  return (
    <Page game={d.game} title='活动日历' tag={d.now?.split(' ')[0] || '日程'} kind='calendar' compact footer={'米游社公告 · ' + d.now}>
      <div className='paper planner'>
        {!!pools.length && (
          <Section title={z ? '调频' : sr ? '活动跃迁' : '活动祈愿'} extra={pools.length + ' 期'}>
            <div className='wishes'>
              {pools.map((p, i) => (
                <div key={i} className='wish'>
                  <h3>{p.title}</h3>
                  <b>
                    <Clock /> {p.remaining}
                  </b>
                  {p.banner ? <img src={p.banner} /> : p.icon ? <img className='wish-icon' src={p.icon} /> : null}
                  <small>{p.label}</small>
                </div>
              ))}
            </div>
          </Section>
        )}
        {!!events.length && <Section title='活动一览'>{events.map(cell)}</Section>}
        {!!d.abyssRows?.length && <Section title='周期挑战'>{d.abyssRows.map(cell)}</Section>}
        {!rows.length && !d.abyssRows?.length && <Empty>暂无活动公告</Empty>}
      </div>
      {!!d.dateList.length && !!rows.length && (
        <Section title='日程总览'>
          <div className='paper dates'>
            <div className='date-head'>
              {d.dateList.flatMap(m => m.dates.map(t => (
                  <span key={m.month + '-' + t.day} className={d.nowDate === t.day ? 'today' : ''}>
                    {t.day}
                    <small>{t.weekday}</small>
                  </span>
                ))
              )}
            </div>
            {d.rows.map((r, i) => (
              <div className='time-lane' key={i}>
                {r.map((a, j) => (
                  <div key={j} style={{ left: a.left + '%', width: a.width + '%' }} className={'lane-' + a.type}>
                    {a.title}
                  </div>
                ))}
              </div>
            ))}
            <i style={{ left: d.nowLeft + '%' }} />
          </div>
        </Section>
      )}
    </Page>
  );
}
