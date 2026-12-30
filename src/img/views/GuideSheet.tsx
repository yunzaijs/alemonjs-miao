import React from 'react';
import { Page, Section } from './CardKit.js';

export type Sheet = {
  title: string;
  tag: string;
  meta: string;
  game?: 'gs' | 'sr' | 'common';
  footer: string;
  groups: { title: string; extra?: string; rows: [string, string, string?][] }[];
};
export function sheetText(sheet: Sheet) {
  return [
    sheet.title + ' · ' + sheet.tag,
    sheet.meta,
    ...sheet.groups.map(g => ['【' + g.title + '】', ...g.rows.map(([a, b, c]) => [a, b, c].filter(Boolean).join('\n'))].join('\n\n')),
    sheet.footer
  ].join('\n\n');
}
export default function GuideSheet({ data }: { data: Sheet }) {
  const rail = data.game === 'sr';
  const accent = rail ? '#79613c' : data.game === 'gs' ? '#916941' : '#285d91';

  return (
    <Page game={data.game ?? 'common'} kind='manual' title={data.title} tag={data.tag} meta={data.meta} footer={data.footer}>
      <style>{`.manual .step{display:flex;align-items:flex-start;gap:18px;padding:21px 22px;line-height:1.45}
 .manual .step+.step{border-top:1px solid #293c5621}
 .manual .stepnum{flex:0 0 42px;text-align:center;letter-spacing:1px;font-size:21px;line-height:38px;background:#ffffffbd;border:1px solid #41547524;border-radius:${rail ? '1px' : '12px'}}
 .manual .stepbody{flex:1;min-width:0;overflow-wrap:anywhere}
 .manual .steptitle{color:#23344b;font-weight:800;font-size:26px}
 .manual .stepnote{margin-top:5px;color:#535e70;font-size:22px;white-space:pre-line}
 .manual .stepcmd{display:inline-block;margin-top:10px;background:#ffffffce;border-radius:7px;padding:5px 13px;font-size:23px;font-weight:700}
 `}</style>
      {data.groups.map(group => (
        <Section key={group.title} title={group.title} extra={group.extra}>
          <div className='paper' style={{ background: rail ? '#efefef' : data.game === 'gs' ? '#f4eee4' : '#eef4fa', color: accent }}>
            {group.rows.map(([label, desc, command], i) => (
              <div className='step' key={i}>
                <b className='stepnum'>{String(i + 1).padStart(2, '0')}</b>
                <div className='stepbody'>
                  <div className='steptitle'>{label}</div>
                  {desc && <div className='stepnote'>{desc}</div>}
                  {command && <div className='stepcmd'>{command}</div>}
                </div>
              </div>
            ))}
          </div>
        </Section>
      ))}
    </Page>
  );
}
