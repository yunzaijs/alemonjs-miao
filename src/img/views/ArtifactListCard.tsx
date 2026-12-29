import React from 'react';
import { scoreCharacterArtifacts } from '@src/model/miao/artisMark.js';
import type { ProfileAvatar } from '@src/model/miao/enka.js';
import { Page, Section, Face, Empty } from './CardKit.js';

export interface ArtifactListData {
  game: string;
  uid: string;
  avatars: ProfileAvatar[];
  source?: string;
  snapshot?: string;
}

interface Props {
  data: ArtifactListData;
}

export default function ArtifactListCard({ data }: Props) {
  const { avatars, game, uid } = data;

  // 预计算评分并排序（避免排序过程中重复计算）
  const scored = avatars
    .filter(av => av.artifacts && av.artifacts.length > 0)
    .map(av => ({ av, score: scoreCharacterArtifacts(av) }))
    .sort((a, b) => b.score.totalMark - a.score.totalMark);

  const sr = game === 'sr',
    slots = sr ? ['头部', '手部', '躯干', '脚部', '位面球', '连结绳'] : ['生之花', '死之羽', '时之沙', '空之杯', '理之冠'];

  return (
    <Page
      game={game}
      tag={data.snapshot ?? '装备评分'}
      title={sr ? '遗器总览' : '圣遗物总览'}
      uid={uid}
      kind='artifacts'
      footer={data.source ?? '加权词条按部位求和 · 总评按已装备部位的平均词条数计算'}
      compact
    >
      <Section title='部位评分' extra={'按总分排序 · ' + scored.length + ' 位'}>
        <div className='paper matrix' style={{ gridTemplateColumns: '145px repeat(' + slots.length + ', 1fr) 78px' }}>
          <strong>角色</strong>
          {slots.map(s => (
            <strong key={s}>{s}</strong>
          ))}
          <strong>合计</strong>
          {scored.map(({ av, score }) => (
            <React.Fragment key={av.id}>
              <div className='pair'>
                <Face name={av.name} src={av.icon} game={game} />
                <div>
                  {av.name}
                  <small>Lv.{av.level}</small>
                </div>
              </div>
              {slots.map((s, i) => {
                const art = av.artifacts?.find(a => Number(a.pos) === i + 1);
                const mark = score.artifacts.find(a => Number(a.pos) === i + 1);

                return (
                  <div key={s}>
                    {art ? (
                      <>
                        <Face game='item' src={art.icon} name={s} star={art.rarity} />
                        <small>
                          {mark?.mark.toFixed(1)} {mark?.grade.grade}
                        </small>
                      </>
                    ) : (
                      '—'
                    )}
                  </div>
                );
              })}
              <div>
                <b>{score.totalMark.toFixed(1)}</b>
                <small>{score.grade.grade}</small>
              </div>
            </React.Fragment>
          ))}
        </div>
        {!scored.length && <Empty>暂无装备记录</Empty>}
      </Section>
    </Page>
  );
}
