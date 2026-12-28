import React from 'react';
import { Page, Section, Face } from './CardKit.js';
import mapCode from '@src/assets/common/official-map.png';
import { GS_CHARACTER_DATA } from '@src/assets/gs/character/index.js';

export default function MapGuideCard({ resource }: { resource: string }) {
  const users = Object.values(GS_CHARACTER_DATA).filter(c => c.materials?.specialty === resource);

  return (
    <Page kind='map-guide' title={resource} tag='采集指南' meta='提瓦特大地图'>
      <Section title='官方地图' extra='点位图片暂时不可用'>
        <div className='paper pair'>
          <img alt='原神官方地图二维码' src={mapCode} width='184' height='184' />
          <div>
            <h3>长按识别二维码，打开原神地图</h3>
            <p>在地图的筛选栏搜索「{resource}」，勾选资源查看分布。</p>
            <small>act.mihoyo.com</small>
          </div>
        </div>
      </Section>
      {users.length > 0 && (
        <Section title='突破需要该特产的角色'>
          <div className='roster'>
            {users.map(c => (
              <div key={c.id}>
                <Face name={c.name} star={c.star} />
                <b>{c.name}</b>
              </div>
            ))}
          </div>
        </Section>
      )}
    </Page>
  );
}
