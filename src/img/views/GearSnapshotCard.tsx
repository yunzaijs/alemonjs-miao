import React from 'react';
import { Page, Section, Face, Empty } from './CardKit.js';
type Item = { name: string; num: number; at: string; auto: boolean; characters: { name: string; rarity: number; faceImg?: string }[] };
type Row = { name: string; rarity: number; faceImg?: string; visible: boolean; changes: { slot: string; target: string; worn: string; hint: string }[] };
interface Data {
  uid: string;
  title: string;
  meta: string;
  label: string;
  list?: Item[];
  rows?: Row[];
}
const box = { borderRadius: 16, padding: '18px 22px', background: '#f5efe6', border: '2px solid #e3d7c3', marginBottom: 16, color: '#39465c', fontSize: 22 };

export default function GearSnapshotCard({ data: d }: { data: Data }) {
  return (
    <Page
      kind='gear-snapshot'
      uid={d.uid}
      tag='私聊 · 装备快照'
      title={d.title}
      meta={d.meta}
      footer={d.rows ? '同属性装备可能有多件 · 请在游戏内手动核对' : '私聊 /原神保存快照 名称 · 最后写入后保留 30 天'}
    >
      <Section title={d.rows ? '装备还原清单' : '我的配装'} extra={d.label}>
        {d.list?.length === 0 && <Empty>暂无快照，发送 /原神保存快照 深渊</Empty>}
        {d.list?.map(s => (
          <div key={s.num} style={box}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <b style={{ color: '#926937' }}>#{s.num}</b>
              <b style={{ flex: 1, overflowWrap: 'anywhere' }}>{s.name}</b>
              <span style={{ color: '#806543', fontSize: 18 }}>
                {s.auto ? '自动' : '手动'} · {s.at}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
              {s.characters.map(a => (
                <Face key={a.name} name={a.name} src={a.faceImg} star={a.rarity} />
              ))}
            </div>
          </div>
        ))}
        {d.rows?.map(a => (
          <div key={a.name} style={box}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <Face name={a.name} src={a.faceImg} star={a.rarity} />
              <b style={{ flex: 1 }}>{a.name}</b>
              <b style={{ color: a.changes.length ? '#996932' : '#517b74' }}>
                {!a.visible ? '当前未展示' : a.changes.length ? a.changes.length + ' 处变化' : '配装一致'}
              </b>
            </div>
            {a.changes.map(c => (
              <div key={c.slot} style={{ borderTop: '1px solid #d8cbb7', marginTop: 14, paddingTop: 12, lineHeight: 1.55 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <b>{c.slot}</b>
                  <span style={{ color: '#84613c', fontSize: 18 }}>{c.hint}</span>
                </div>
                <div style={{ fontSize: 19, color: '#6c737d' }}>当前 · {c.worn}</div>
                <div style={{ fontSize: 20, color: '#875f32' }}>目标 · {c.target}</div>
              </div>
            ))}
          </div>
        ))}
      </Section>
    </Page>
  );
}
