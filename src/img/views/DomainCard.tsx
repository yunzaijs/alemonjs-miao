import React from 'react';
import { Page, Section } from './CardKit';
import type { domainList } from '@src/model/miao/domains';
export default function DomainCard({ data: d, icons = {} }: { data: ReturnType<typeof domainList>; icons?: Record<string, string> }) {
  return (
    <Page game='gs' kind='simulator' title='圣遗物副本' tag='喵喵工坊' meta='每次模拟从两套圣遗物中等概率抽取一套'>
      <Section title='副本与掉落' extra={d.page + ' / ' + d.pages + ' 页'}>
        <div style={{ display: 'grid', gap: 13 }}>
          {d.items.map((x, i) => (
            <div key={x.name} style={{ padding: '16px 22px', background: '#f7f2ea', border: '4px double #ddceb6', borderRadius: 14, color: '#364156' }}>
              <div style={{ display: 'flex', gap: 13, alignItems: 'center' }}>
                <b style={{ color: '#987349', fontSize: 24 }}>{String(i + 1 + (d.page - 1) * 6).padStart(2, '0')}</b>
                <b style={{ fontSize: 26 }}>{x.name}</b>
                <span style={{ marginLeft: 'auto', color: '#865f31', fontSize: 19 }}>{x.aliases.join(' · ')}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 11 }}>
                {x.sets.map(name => (
                  <div
                    key={name}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      background: '#fffaf3',
                      padding: '5px 10px',
                      minHeight: 56,
                      fontSize: 21,
                      borderRadius: 6
                    }}
                  >
                    {icons[name] ? (
                      <img src={icons[name]} width={46} height={46} style={{ objectFit: 'contain', background: '#ecdfc8', borderRadius: 8 }} alt='' />
                    ) : (
                      <span style={{ color: '#b08e55' }}>✦</span>
                    )}
                    {name}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>
      <div style={{ fontSize: 20, color: '#6e583c', marginTop: 20 }}>指定副本用 /喵喵刷副本 绝缘 时之沙，指定套装用 /喵喵刷圣遗物 绝缘 时之沙。</div>
    </Page>
  );
}
