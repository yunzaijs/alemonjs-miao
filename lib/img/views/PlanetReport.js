import React from 'react';
import HTML from './HTML.js';

function PlanetReport({ data }) {
    return (React.createElement(HTML, { game: 'hyg', style: { margin: 0 } },
        React.createElement("div", { style: { padding: 36, background: 'linear-gradient(135deg,#184e59,#5eb6a0)', textAlign: 'left', color: 'white' } },
            React.createElement("div", { style: { letterSpacing: 5, fontSize: 19 } }, "\u661F\u5E03\u8C37\u5730 \u2726 \u55B5\u55B5"),
            React.createElement("div", { style: { fontSize: 40, fontWeight: 800, margin: '12px 0 24px' } }, data.title),
            React.createElement("div", { style: { borderRadius: 24, background: '#fffdf5', padding: 18, color: '#224e50' } }, data.lines.map((line, i) => (React.createElement("div", { key: i, style: { padding: '14px 18px', background: i % 2 ? '#e9f6ed' : 'transparent', borderRadius: 14, fontSize: 23, overflowWrap: 'anywhere' } }, line)))))));
}

export { PlanetReport as default };
