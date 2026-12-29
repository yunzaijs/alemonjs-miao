import React from 'react';
import type { ProfileAvatar } from '@src/model/miao/enka.js';
import { scoreCharacterArtifacts } from '@src/model/miao/artisMark.js';
import { Page, Section, Face, Gear, Metrics } from './CardKit.js';

export interface ProfileDetailData {
  game: string;
  uid: string;
  avatar: ProfileAvatar;
  scene?: string;
  source?: string;
  snapshot?: string;
}
interface Props {
  data: ProfileDetailData;
}

export default function ProfileDetailCard({ data: { avatar: a, game, uid, snapshot, scene, source } }: Props) {
  const sr = game === 'sr',
    score = scoreCharacterArtifacts(a);

  return (
    <Page
      scene={scene}
      title={a.name}
      uid={uid}
      game={game}
      kind='detail'
      footer={source ?? (score.artifacts.length ? '加权词条按角色权重计算 · 总评按已装备部位的平均值计算' : undefined)}
      tag={snapshot ?? '角色面板'}
      hero={<Face name={a.name} src={a.icon} game={game} star={a.rarity} />}
      meta={[a.element, 'Lv.' + a.level, a.cons + (sr ? '魂' : '命'), !sr && a.fetter ? '好感 ' + a.fetter : ''].filter(Boolean).join(' · ')}
    >
      {a.talent && (
        <Metrics
          items={[
            [sr ? '普攻' : '普通攻击', a.talent.a],
            [sr ? '战技' : '元素战技', a.talent.e],
            [sr ? '终结技' : '元素爆发', a.talent.q]
          ]}
        />
      )}
      {a.stats?.length ? (
        <Section title='基础属性'>
          <div className='paper stats'>
            {a.stats.map(s => (
              <div className='row' key={s.key}>
                <span>{s.name}</span>
                <div>
                  <b>{s.value}</b>
                  {s.base && (
                    <small>
                      {s.base} {s.plus && ' + ' + s.plus}
                    </small>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Section>
      ) : null}
      {(!!a.weapon || !!a.artifacts?.length) && (
        <Section
          title={sr ? '光锥与遗器' : '武器与圣遗物'}
          extra={a.artifacts?.length ? '加权合计 ' + score.totalMark.toFixed(1) + ' · 均值 ' + score.avgMark.toFixed(1) + ' · ' + score.grade.grade : ''}
        >
          <div className='paper'>
            <Gear avatar={a} game={game} />
          </div>
        </Section>
      )}
      <div className='relics'>
        {a.artifacts?.map((r, index) => {
          const sub = score.artifacts[index];

          return (
            <div key={r.pos} className='paper'>
              <div className='pair'>
                <Face square name={r.name || r.setName} game='item' src={r.icon} star={r.rarity} mark={'+' + r.level} />
                <div>
                  <h3>{r.name || r.setName}</h3>
                  <b>
                    {r.mainName} {r.mainValue}
                  </b>
                </div>
              </div>
              {r.subStats.map((s, i) => (
                <div className='row' key={i}>
                  {s.name}
                  <strong>{s.value}</strong>
                </div>
              ))}
              <div className='row'>
                <small>{r.setName}</small>
                <em>
                  {sub.mark.toFixed(1)} · {sub.grade.grade}
                </em>
              </div>
            </div>
          );
        })}
      </div>
    </Page>
  );
}
