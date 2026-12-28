import { criticalStats } from '@src/model/miao/profileRank.js';
import React from 'react';
import { scoreCharacterArtifacts } from '@src/model/miao/artisMark.js';
import type { ProfileAvatar } from '@src/model/miao/enka.js';
import { Page, Face, Metrics, Section, Gear } from './CardKit.js';

export interface GroupTopData {
  game: string;
  uid: string;
  avatar: ProfileAvatar;
  rank: number;
  submitted?: number;
  type: string;
}
interface Props {
  data: GroupTopData;
}
const TYPE_LABELS: Record<string, string> = {
  mark: '圣遗物评分',
  crit: '双暴'
};

export default function GroupTopCard({ data }: Props) {
  const { avatar, game, uid, type } = data;

  const artScore = scoreCharacterArtifacts(avatar);
  const typeLabel = TYPE_LABELS[type] ?? type;
  const consLabel = game === 'sr' ? '星魂' : '命座';

  const { critRate, critDmg, crit } = criticalStats(avatar);

  return (
    <Page
      title={avatar.name}
      game={game}
      uid={uid}
      kind='champion'
      footer='榜首按提交时的分数确定 · 配装来自当前展示柜'
      tag={'群内最强 · ' + (game === 'sr' && type === 'mark' ? '遗器评分' : typeLabel)}
      meta={'Lv.' + avatar.level + ' · ' + avatar.element + ' · ' + consLabel + ' ' + avatar.cons}
    >
      <div className='laurel'>
        <Face game={game} name={avatar.name} src={avatar.icon} star={avatar.rarity} />
        <b>NO. {data.rank || 1}</b>
      </div>
      <Metrics
        items={[
          ['提交时分数', data.submitted === undefined ? '—' : data.submitted.toFixed(1) + (type === 'crit' ? '%' : '')],
          ['当前加权合计', artScore.artifacts.length ? artScore.totalMark.toFixed(1) + ' · ' + artScore.grade.grade : '—'],
          ['当前双暴合计', crit === undefined ? '—' : crit.toFixed(1) + '%']
        ]}
      />
      <Section title='当前配装' extra={crit === undefined ? '双暴数据不完整' : '暴击率 ' + critRate + '% · 暴击伤害 ' + critDmg + '%'}>
        <div className='paper'>
          <Gear avatar={avatar} game={game} />
        </div>
      </Section>
    </Page>
  );
}
