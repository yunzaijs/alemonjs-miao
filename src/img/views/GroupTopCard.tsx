import React from 'react';
import { scoreCharacterArtifacts } from '@src/model/miao/artisMark.js';
import type { ProfileAvatar } from '@src/model/miao/enka.js';
import { Page, Face, Metrics, Section, Gear } from './CardKit.js';

export interface GroupTopData {
  game: string;
  uid: string;
  avatar: ProfileAvatar;
  rank: number;
  type: string;
}
interface Props {
  data: GroupTopData;
}
const TYPE_LABELS: Record<string, string> = {
  mark: '圣遗物评分',
  crit: '双爆'
};

export default function GroupTopCard({ data }: Props) {
  const { avatar, game, uid, type } = data;

  const artScore = scoreCharacterArtifacts(avatar);
  const typeLabel = TYPE_LABELS[type] ?? type;
  const consLabel = game === 'sr' ? '星魂' : '命座';

  // 双爆值
  let critRate = 0;
  let critDmg = 0;

  if (avatar.stats) {
    for (const stat of avatar.stats) {
      if (stat.key === 'critRate' || stat.name === '暴击率') {
        critRate = parseFloat(stat.value.replace('%', '')) || 0;
      }

      if (stat.key === 'critDmg' || stat.name === '暴击伤害') {
        critDmg = parseFloat(stat.value.replace('%', '')) || 0;
      }
    }
  }

  return (
    <Page
      title={avatar.name}
      game={game}
      uid={uid}
      kind='champion'
      tag={'群内最强 · ' + (game === 'sr' && type === 'mark' ? '遗器评分' : typeLabel)}
      meta={'Lv.' + avatar.level + ' · ' + avatar.element + ' · ' + consLabel + ' ' + avatar.cons}
    >
      <div className='laurel'>
        <Face game={game} name={avatar.name} src={avatar.icon} star={avatar.rarity} />
        <b>NO. {data.rank || 1}</b>
      </div>
      <Metrics
        items={[
          ['装备评分', artScore.totalMark + ' · ' + artScore.grade.grade],
          ['双暴', Math.round((critRate + critDmg) * 10) / 10 + '%']
        ]}
      />
      <Section title='配装记录' extra={'暴击率 ' + critRate + '% · 暴击伤害 ' + critDmg + '%'}>
        <div className='paper'>
          <Gear avatar={avatar} game={game} />
        </div>
      </Section>
    </Page>
  );
}
