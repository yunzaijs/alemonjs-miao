import React from 'react';
import type { RankEntry } from '@src/model/miao/profileRank.js';

import { Page, Section, Face, Empty } from './CardKit.js';

export interface RankListData {
  game: string;
  charName: string;
  faceImg?: string;
  charElement?: string;
  type: string; // 'mark' | 'crit'
  entries: RankEntry[];
  submitted?: boolean;
}
interface Props {
  data: RankListData;
}

export default function RankListCard({ data: d }: Props) {
  const mark = d.type === 'mark';

  return (
    <Page
      title={d.charName}
      hero={<Face src={d.faceImg} name={d.charName} game={d.game} />}
      tag={d.submitted ? '已提交 · 群内排行' : '群内排行榜'}
      kind='league'
      footer={
        d.submitted
          ? 'UID 和分数已在本群公开，可随时撤回。'
          : '/' + (d.game === 'sr' ? '星铁' : '原神') + d.charName + '提交排名　公开 UID 和分数 · 退出排名可撤回'
      }
      game={d.game}
      meta={[d.charElement, mark ? (d.game === 'sr' ? '遗器评分' : '圣遗物评分') : '双暴'].filter(Boolean).join(' · ')}
    >
      <Section title={mark ? '加权词条合计' : '暴击率与暴击伤害之和'} extra={'展示 ' + d.entries.length + ' 人'}>
        {d.entries.length ? (
          <div className='paper'>
            {d.entries.map(r => (
              <div className='line' key={r.uid}>
                <strong className='medal' data-place={r.rank}>
                  {r.rank}
                </strong>
                <span>UID {r.uid}</span>

                <b>
                  {r.score.toFixed(1)}
                  {mark ? ' 分' : '%'}
                </b>
              </div>
            ))}
          </div>
        ) : (
          <Empty>暂无上榜记录</Empty>
        )}
      </Section>
    </Page>
  );
}
