import React from 'react';
import { Page, Section } from './CardKit';
import type { RouteReport } from '@src/model/miao/gsRoute';
const box = { background: 'var(--paper)', color: 'var(--ink)', padding: '16px 22px', borderRadius: 14, fontSize: 23, marginBottom: 10 };

export default function GsRouteCard({ data: d }: { data: RouteReport }) {
  const p = d.selected;
  const type = d.estimate ? d.currency + '预估' : d.abyss ? '深境螺旋攻略' : d.character ? '突破材料' : d.hunt ? '讨伐路线' : '采集路线';
  const status = [d.stale ? '使用缓存' : '', d.unavailable ? d.unavailable + ' 个合集未响应' : ''].filter(Boolean).join(' · ');

  return (
    <Page
      game={d.game}
      kind='map-guide'
      title={d.name + ' · ' + type}
      tag='米游社攻略'
      meta={p ? p.author + ' · ' + p.date : d.estimate ? '米游社 · 版本统计' : d.abyss ? '深境螺旋 · 版本索引' : '提瓦特 · 路线索引'}
      footer={
        status ||
        (d.estimate
          ? '作者估算 · 月卡、活动和探索完成度会影响实际收益'
          : d.abyss
            ? '米游社作者攻略 · 请核对版本与当期敌人配置'
            : '攻略由米游社作者发布 · 地图点位以当前游戏版本为准')
      }
    >
      <Section title={p ? (d.estimate ? '作者统计图' : d.abyss ? '攻略配图' : '路线配图') : '匹配攻略'} extra={d.page + ' / ' + d.pages + ' 页'}>
        {p ? (
          <div style={box}>
            <b>{p.title}</b>
            {d.preview.icon.startsWith('data:image/') ? (
              <img style={{ display: 'block', marginTop: 14, width: '100%', maxHeight: 4000, objectFit: 'contain', borderRadius: 8 }} src={d.preview.icon} />
            ) : (
              <p>配图暂不可用，请查看作者原帖。</p>
            )}
            <div style={{ marginTop: 12, fontSize: 18, color: 'var(--accent)' }}>{p.url}</div>
          </div>
        ) : (
          <>
            {d.missing && <div style={box}>原攻略已不在当前索引，请重新选择。</div>}
            {d.rows.map((r, i) => (
              <div key={r.url} style={box}>
                <b>
                  {(d.page - 1) * 6 + i + 1}. {r.title}
                </b>
                <div style={{ marginTop: 8, fontSize: 19, color: 'var(--accent)' }}>
                  {r.author} · {r.date} · {r.images.length} 张
                </div>
              </div>
            ))}
            {!d.total && (
              <div style={box}>
                {d.unavailable
                  ? '部分来源不可用，暂未找到相关攻略。'
                  : d.estimate
                    ? '未检索到相符的' + d.currency + '统计图。'
                    : d.abyss
                      ? '未检索到该版本的深渊攻略。'
                      : '暂无匹配攻略，可通过下方按钮查询点位。'}
                {d.specialty && ' 角色特产为' + d.specialty + '。'}
              </div>
            )}
          </>
        )}
      </Section>
    </Page>
  );
}
