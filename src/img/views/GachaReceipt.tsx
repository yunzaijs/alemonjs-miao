import React from 'react';
import type { ImportRow } from '@src/model/miao/gachaLog';
import { Page, Metrics, Section } from './CardKit';

type Data = { game: 'gs' | 'sr'; uid: string; rows: ImportRow[]; archive: boolean };
export default function GachaReceipt({ data: d }: { data: Data }) {
  const rail = d.game === 'sr';
  const sum = (key: 'received' | 'added' | 'total') => d.rows.reduce((n, r) => n + r[key], 0);
  const grid: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: '2fr repeat(3,1fr)',
    textAlign: 'right',
    alignItems: 'center',
    padding: '19px 21px',
    fontSize: 22
  };

  return (
    <Page
      game={d.game}
      kind='gacha-receipt'
      title={(rail ? '跃迁' : '祈愿') + '记录更新'}
      uid={d.uid}
      tag={d.archive ? '历史导入' : '官方链接'}
      meta={sum('added') ? '已合并到当前角色存档' : '没有新增记录，已保留原存档'}
      footer='仅统计当前用户绑定的游戏角色 · 记录按卡池与 ID 去重'
    >
      <Metrics
        items={[
          [d.archive ? '本批记录' : '本次读取', sum('received')],
          ['新增记录', sum('added')],
          ['累计抽数', sum('total')]
        ]}
      />
      <Section title='分池明细' extra={d.archive ? '历史记录合并' : '官方接口可查范围'}>
        <div className='paper'>
          <div style={{ ...grid, color: '#806b52', background: '#e1cead44', fontSize: 19 }}>
            <span style={{ textAlign: 'left' }}>卡池</span>
            <span>读取</span>
            <span>新增</span>
            <span>累计</span>
          </div>
          {d.rows.map(r => (
            <div key={r.name} style={{ ...grid, borderTop: '1px solid #927c581f' }}>
              <b style={{ textAlign: 'left' }}>{r.name}</b>
              <span>{r.received}</span>
              <b style={{ color: r.added ? '#338167' : '#888' }}>{r.added ? '+' + r.added : '0'}</b>
              <b>{r.total}</b>
            </div>
          ))}
        </div>
      </Section>
      <Section title='记录说明'>
        <div className='paper' style={{ padding: 20, fontSize: 20, lineHeight: 1.7 }}>
          本次重复 {sum('received') - sum('added')} 条。{d.archive ? '导入不改变已有链接授权。' : '链接授权最多保留 24 小时。'}
          可用下方按钮查看累计统计和角色池明细。
        </div>
      </Section>
    </Page>
  );
}
