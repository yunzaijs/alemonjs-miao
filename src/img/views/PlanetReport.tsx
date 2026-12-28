import React from 'react';
import HTML from './HTML.js';
export default function PlanetReport({ data }: { data: { title: string; lines: string[] } }) {
  return (
    <HTML game='hyg' style={{ margin: 0 }}>
      <div style={{ padding: 36, background: 'linear-gradient(135deg,#184e59,#5eb6a0)', textAlign: 'left', color: 'white' }}>
        <div style={{ letterSpacing: 5, fontSize: 19 }}>星布谷地 ✦ 喵喵</div>
        <div style={{ fontSize: 40, fontWeight: 800, margin: '12px 0 24px' }}>{data.title}</div>
        <div style={{ borderRadius: 24, background: '#fffdf5', padding: 18, color: '#224e50' }}>
          {data.lines.map((line, i) => (
            <div
              key={i}
              style={{ padding: '14px 18px', background: i % 2 ? '#e9f6ed' : 'transparent', borderRadius: 14, fontSize: 23, overflowWrap: 'anywhere' }}
            >
              {line}
            </div>
          ))}
        </div>
      </div>
    </HTML>
  );
}
