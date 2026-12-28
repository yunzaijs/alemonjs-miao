import React from 'react';
import type { RankEntry } from '@src/model/miao/profileRank.js';
import { getGrade } from '@src/model/miao/artisMark.js';
import { Page, Section, Face, Empty } from './CardKit.js';

export interface RankListData {
  game: string;
  charName: string;
  charElement?: string;
  type: string; // 'mark' | 'crit'
  entries: RankEntry[];
}
interface Props {
  data: RankListData;
}

export default function RankListCard({ data: d }: Props) {
  const mark = d.type === 'mark';

  return (
    <Page
      title={d.charName}
      hero={<Face name={d.charName} game={d.game} />}
      tag='群内排行榜'
      kind='league'
      game={d.game}
      meta={[d.charElement, mark ? (d.game === 'sr' ? '遗器评分' : '圣遗物评分') : '双暴'].filter(Boolean).join(' · ')}
    >
      <Section title='群内排名' extra={d.entries.length + ' 人参与'}>
        {d.entries.length ? (
          <div className='paper'>
            {d.entries.map(r => (
              <div className='line' key={r.uid}>
                <strong className='medal' data-place={r.rank}>
                  {r.rank}
                </strong>
                <span>UID {r.uid}</span>
                {mark && <em>{getGrade(r.score / 5).grade}</em>}
                <b>
                  {r.score} {mark ? '分' : '%'}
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
