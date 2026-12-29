import React, { type ReactNode } from 'react';
import HTML from './HTML.js';
import { getCharacterFace } from '@src/assets/character/index.js';
import type { ProfileAvatar } from '@src/model/miao/enka.js';
import gs from '@src/assets/common/bg/cover-gs.webp';
import sr from '@src/assets/common/bg/cover-sr.webp';
import zzz from '@src/assets/common/bg/cover-zzz.webp';

const games: Record<string, [string, string]> = {
  gs: ['原神', gs],
  sr: ['崩坏：星穹铁道', sr],
  zzz: ['绝区零', zzz],
  bh3: ['崩坏3', ''],
  common: ['喵喵', gs]
};

export function Page({
  game = 'gs',
  title,
  tag,
  meta,
  uid,
  children,
  kind,
  hero,
  footer,
  scene,
  compact = false
}: {
  game?: string;
  title: ReactNode;
  tag: string;
  meta?: ReactNode;
  uid?: string;
  children: ReactNode;
  kind: string;
  hero?: ReactNode;
  footer?: ReactNode;
  scene?: string;
  compact?: boolean;
}) {
  const [label, cover] = games[game] ?? games.gs;

  return (
    <HTML game={game} style={{ width: '780px' }} className={'folio ' + kind + (compact ? ' compact' : '')}>
      <main
        style={
          {
            '--scene':
              'url(' +
              encodeURI(scene ?? cover)
                .replaceAll('(', '%28')
                .replaceAll(')', '%29') +
              ')'
          } as React.CSSProperties
        }
      >
        <header className='cover'>
          <div className='strap'>
            <span>
              <i />
              {label}
            </span>
            <span>{tag}</span>
          </div>
          <div className='identity'>
            {hero}
            <div>
              <h1>{title}</h1>
              {meta && <div className='meta'>{meta}</div>}
              {uid && <div className='uid'>UID {uid}</div>}
            </div>
          </div>
        </header>
        <article>{children}</article>
        <footer>
          <span>{footer}</span>
          <b>MIAO / ALemonJS</b>
        </footer>
      </main>
    </HTML>
  );
}
export function Section({ title, extra, children, styleName = '' }: { title: ReactNode; extra?: ReactNode; children: ReactNode; styleName?: string }) {
  return (
    <section className={styleName}>
      <h2>
        <i />
        {title}
        <small>{extra}</small>
      </h2>
      {children}
    </section>
  );
}
export function Metrics({ items }: { items: [string, ReactNode][] }) {
  return (
    <div className='metrics'>
      {items.map(([label, value]) => (
        <div key={label}>
          <b>{value ?? '—'}</b>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}
export function Face({
  name,
  src,
  game = 'gs',
  star,
  mark,
  square = false
}: {
  name: string;
  src?: string;
  game?: string;
  star?: number;
  mark?: ReactNode;
  square?: boolean;
}) {
  const img = src?.trim() ? src : (game === 'sr' || game === 'gs' || game === 'zzz') && getCharacterFace(game, name);

  return (
    <span className={'face' + (square ? ' square' : '')} data-star={star}>
      {img ? <img src={img} /> : <strong>{name?.slice(0, 1) || '◇'}</strong>}
      {mark !== undefined && mark !== null && <b>{mark}</b>}
    </span>
  );
}
export function Gauge({ value, max = 100 }: { value: number; max?: number }) {
  return (
    <div className='gauge'>
      <div style={{ width: Math.min(100, Math.max(0, (100 * value) / (max || 1))) + '%' }} />
    </div>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className='empty'>
      <svg width='96' height='80' viewBox='0 0 96 80' fill='none' stroke='currentColor' strokeWidth='2'>
        <path d='M8 24Q28 17 48 30Q68 17 88 24V65Q66 60 48 72Q30 60 8 65Z M48 30V72M14 30V58Q29 55 41 63M82 30V58Q67 55 55 63' />
        <path fill='currentColor' stroke='none' d='M48 0Q49 12 61 13Q49 14 48 26Q47 14 35 13Q47 12 48 0M69 2L71 9L78 11L71 13L69 20L67 13L60 11L67 9Z' />
      </svg>
      {children}
    </div>
  );
}
export function Gear({ avatar, game }: { avatar: ProfileAvatar; game: string }) {
  const w = avatar.weapon,
    arts = avatar.artifacts ?? [];

  return (
    <div className='gear'>
      {w && (
        <div className='equip'>
          <Face src={w.icon} game='item' name={w.name} star={w.rarity} square mark={'精' + w.affix} />
          <div>
            <b>{w.name}</b>
            <small>Lv.{w.level}</small>
          </div>
        </div>
      )}
      {arts.length > 0 && (
        <div className='slots'>
          {Array.from({ length: game === 'sr' ? 6 : 5 }, (_, i) => {
            const art = arts.find(a => Number(a.pos) === i + 1);

            return art ? (
              <div key={i}>
                <Face name={art.name || art.setName} game='item' src={art.icon} star={art.rarity} />
                <b>+{art.level}</b>
              </div>
            ) : (
              <div key={i}>
                <span className='vacant'>◇</span>
                <b>—</b>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
export function clean(value: string) {
  return value?.replace(/<[^>]*>/g, '').replace(/\\n/g, '\n') ?? '';
}
