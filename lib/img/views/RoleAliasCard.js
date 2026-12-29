import React from 'react';
import { Page, Face, Section } from './CardKit.js';
import { gameNames } from '../../model/miao/roleAlias.js';

function aliasLines(d) {
    const sr = d.game === 'sr';
    const name = sr ? '克拉拉' : '胡桃';
    const example = sr ? '小克' : '小胡桃';
    if (d.help) {
        return [
            ['查询角色', '/' + name + '别名'],
            ['添加别名', '/喵喵别名设置 ' + name + ' ' + example],
            ['查看列表', '/喵喵别名列表'],
            ['使用别名', '/' + example + '图鉴'],
            ['删除别名', '/喵喵别名删除 ' + example]
        ];
    }
    return d.items.map(x => [d.name ? (x.custom ? '自定义' : '预设') : gameNames[x.game] + ' · ' + x.name, x.alias]);
}
function RoleAliasCard({ data: d }) {
    const game = d.game ?? 'gs';
    const rows = aliasLines(d);
    return (React.createElement(Page, { game: d.game ?? 'common', title: d.name ?? (d.help ? '角色别名' : '自定义别名'), tag: d.help ? '使用指南' : '角色索引', kind: 'alias-book', meta: d.help ? '原神  /  崩坏：星穹铁道' : (d.name ? '角色别名' : '当前机器人') + ' · ' + d.total + ' 个', hero: d.name && React.createElement(Face, { game: game, name: d.name, src: d.faces[d.name] }) },
        React.createElement(Section, { title: d.help ? '以设置新别名为例' : d.name ? '可用昵称' : '别名列表', extra: d.help ? '仅主人可增删' : d.page + ' / ' + d.pages + ' 页' },
            React.createElement("div", { className: 'paper', style: { padding: '10px 24px' } },
                rows.map(([label, value], i) => {
                    const x = d.items[i];
                    return (React.createElement("div", { key: i, style: {
                            display: 'flex',
                            alignItems: 'center',
                            gap: 14,
                            padding: '15px 0',
                            borderBottom: i === rows.length - 1 ? 'none' : '1px solid #8883',
                            fontSize: 22
                        } },
                        x && !d.name && d.faces[x.name] && React.createElement("img", { src: d.faces[x.name], width: 50, height: 50, style: { borderRadius: '50%' } }),
                        React.createElement("span", { style: { flexShrink: 0, color: x?.custom ? '#895f2e' : '#4f596b' } }, label),
                        React.createElement("b", { style: { marginLeft: 'auto', textAlign: 'right', overflowWrap: 'anywhere' } }, value)));
                }),
                !rows.length && (React.createElement("div", { style: { padding: '22px 0' } }, d.name ? '暂无额外别名，可直接使用角色全名。' : '还没有自定义别名。发送 /喵喵别名帮助 查看示例。')))),
        React.createElement("p", { style: { fontSize: 20, color: '#62594f', lineHeight: 1.65 } }, d.help ? '可同时设置多个别名，用空格或逗号分隔。预设名称不可删除。' : '在角色名的位置输入别名即可查询。重名时请加原神或星铁前缀。')));
}

export { aliasLines, RoleAliasCard as default };
