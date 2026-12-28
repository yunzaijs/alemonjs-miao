import React from 'react';

import { Page, Face, Empty } from './CardKit.js';

export interface AbyssUsageItem {
  name: string;
  element: string;
  rarity: number;
  faceImg?: string;
  useRate: number;
  rankClass: string; // "s1" | "s" | "a" | "b" | "f"
}
export interface AbyssUsageCardData {
  title: string;
  version: string;
  update: string;
  list: AbyssUsageItem[];
}
const RANK_LABELS: Record<string, string> = {
  s1: 'S+',
  s: 'S',
  a: 'A',
  b: 'B',
  f: 'C'
};

const RANK_ORDER = ['s1', 's', 'a', 'b', 'f'];

export default function AbyssUsageCard({ data }: { data: AbyssUsageCardData }) {
  const groups = new Map<string, AbyssUsageItem[]>();

  for (const rank of RANK_ORDER) {
    groups.set(rank, []);
  }

  for (const item of data.list) {
    const arr = groups.get(item.rankClass);

    if (arr) {
      arr.push(item);
    } else {
      groups.get('f')?.push(item);
    }
  }

  for (const arr of groups.values()) {
    arr.sort((a, b) => b.useRate - a.useRate);
  }

  return (
    <Page title={data.title || '角色使用率'} tag='出场统计' kind='usage' meta={data.version} footer={data.update} compact>
      {RANK_ORDER.map(rank => {
        const group = groups.get(rank) ?? [];

        return group.length ? (
          <div className='paper tier' key={rank} data-tier={rank}>
            <strong>{RANK_LABELS[rank]}</strong>
            <div>
              {group.map(c => (
                <div key={c.name}>
                  <Face name={c.name} star={c.rarity} src={c.faceImg} square />
                  <small>{c.name}</small>
                  <b>{c.useRate.toFixed(1)}%</b>
                </div>
              ))}
            </div>
          </div>
        ) : null;
      })}
      {!data.list.length && <Empty>暂无使用数据</Empty>}
    </Page>
  );
}
