import React from 'react';
import { Page, Section, Empty } from './CardKit.js';
import type { matchCards } from '@src/model/miao/tarotExchange';
interface Data {
  display: string;
  offer: string;
  give: string[];
  need: string[];
  items: ReturnType<typeof matchCards>;
  label: string;
  reason: string;
  count: number;
}
export default function TarotExchangeCard({ data: d }: { data: Data }) {
  return (
    <Page kind='tarot-exchange' title='月谕圣牌交换' tag='本群匹配' meta={d.display} footer='登记有效 30 天 · 可随时撤回 · 请在游戏内确认'>
      <div
        style={{
          background: 'radial-gradient(ellipse at top right,#685180,#2a233f)',
          padding: '24px 28px',
          color: '#fae7c0',
          borderRadius: 18,
          fontSize: 22,
          lineHeight: 1.8
        }}
      >
        <div>✦ {d.offer ? '声明提供 · ' + d.offer : '重复卡 · ' + (d.give.join('、') || '暂无')}</div>
        <div style={{ color: '#fff' }}>待收集 · {d.need.join('、') || '已集齐'}</div>
        {d.offer && <div style={{ fontSize: 17 }}>按提供的卡名查找，未核验是否有重复卡。</div>}
      </div>
      <Section title={'可互换的群友 · ' + d.count} extra={d.label}>
        {d.items.length ? (
          d.items.map(r => (
            <div
              key={r.display}
              style={{ marginBottom: 14, background: '#f6f1e8', borderRadius: 14, padding: '16px 22px', border: '2px solid #ddcfb7', fontSize: 22 }}
            >
              <b style={{ color: '#424d63' }}>{r.display}</b>
              <div style={{ borderTop: '1px solid #e2d4c1', marginTop: 10, paddingTop: 10, display: 'grid', gridTemplateColumns: '90px 1fr', gap: 8 }}>
                <span style={{ color: '#946934' }}>我给出</span>
                <span>{r.give.join('、')}</span>
                <span style={{ color: '#526c80' }}>我换回</span>
                <span>{r.receive.join('、')}</span>
              </div>
            </div>
          ))
        ) : (
          <Empty>{d.reason}</Empty>
        )}
      </Section>
    </Page>
  );
}
