import React from 'react';
import { Page, Section, Face } from './CardKit.js';
import mapCode from '@src/assets/common/official-map.png';
import { GS_CHARACTER_DATA } from '@src/assets/gs/character/index.js';

export function mapUsers(resource: string) {
  return Object.values(GS_CHARACTER_DATA)
    .filter(c => c.materials?.specialty === resource)
    .map(c => ({ name: String(c.name), star: Number(c.star), id: Number(c.id) }));
}
export default function MapGuideCard({
  resource,
  users = mapUsers(resource)
}: {
  resource: string;
  users?: (ReturnType<typeof mapUsers>[number] & { faceImg?: string })[];
}) {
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
                <Face name={c.name} src={c.faceImg} star={c.star} />
                <b>{c.name}</b>
              </div>
            ))}
          </div>
        </Section>
      )}
    </Page>
  );
}
