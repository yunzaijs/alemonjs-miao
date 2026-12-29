import React from 'react';
import { Page, Section } from './CardKit.js';
import type { equipmentAliasRows } from '@src/model/miao/equipmentAlias.js';
type Data = { game: 'gs' | 'sr'; term: string; items: ReturnType<typeof equipmentAliasRows>; total: number; label: string };
export default function EquipmentAliases({ data: d }: { data: Data }) {
  const sr = d.game === 'sr';
  const base = sr ? '/星铁' : '/原神';
  const label = sr ? '光锥' : '武器';

  return (
    <Page
      game={d.game}
      title={label + '别名'}
      meta={'收录匹配 ' + d.total + ' 件 · ' + d.label}
      kind='equipment-alias'
      tag='装备图鉴'
      footer={'发送 ' + base + '查看' + label + '别名 + 关键词 · 支持装备和角色名'}
    >
      <Section title={d.term ? '搜索 · ' + d.term : '名称索引'} extra={label + ' / 简称与专武'}>
        {d.items.map(item => (
          <div
            key={item.name}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              padding: '16px 20px',
              marginBottom: 12,
              background: sr ? '#f1f1f1' : '#f6f1e8',
              borderRadius: sr ? 4 : 16,
              border: sr ? '2px dashed #c7c8ca' : '4px double #dfd2bc'
            }}
          >
            <div
              style={{
                width: 88,
                height: 88,
                borderRadius: sr ? 5 : 15,
                flexShrink: 0,
                background: sr ? '#e3dccf' : '#ede3cf',
                display: 'grid',
                placeItems: 'center',
                fontSize: 32,
                color: '#946637'
              }}
            >
              {item.icon.startsWith('data:image/') ? <img src={item.icon} style={{ width: 84, height: 84, objectFit: 'contain' }} /> : item.name.slice(0, 1)}
            </div>
            <div style={{ color: '#38475d', fontSize: 24, flex: 1, overflowWrap: 'anywhere' }}>
              <b>{item.name}</b>
              <div style={{ marginTop: 6, color: '#765935', fontSize: 20, lineHeight: 1.55 }}>{item.words.join(' · ') || '请使用装备全名'}</div>
              {!item.available && <small>缺少可靠属性，暂不参与换装</small>}
            </div>
          </div>
        ))}
      </Section>
      {d.items.length === 1 && (
        <Section title='指令示例'>
          <div className='paper' style={{ fontSize: 22, lineHeight: 1.8, padding: '18px 24px' }}>
            {base + d.items[0].name + label + '图鉴'}
            <br />
            {base + d.items[0].name + label + '养成'}
          </div>
        </Section>
      )}
    </Page>
  );
}
