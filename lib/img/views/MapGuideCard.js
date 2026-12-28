import React from 'react';
import { Page, Section, Face } from './CardKit.js';
import fileUrl from '../../assets/common/official-map.png.js';
import { GS_CHARACTER_DATA } from '../../assets/gs/character/index.js';

function mapUsers(resource) {
    return Object.values(GS_CHARACTER_DATA)
        .filter(c => c.materials?.specialty === resource)
        .map(c => ({ name: String(c.name), star: Number(c.star), id: Number(c.id) }));
}
function MapGuideCard({ resource, users = mapUsers(resource) }) {
    return (React.createElement(Page, { kind: 'map-guide', title: resource, tag: '\u91C7\u96C6\u6307\u5357', meta: '\u63D0\u74E6\u7279\u5927\u5730\u56FE' },
        React.createElement(Section, { title: '\u5B98\u65B9\u5730\u56FE', extra: '\u70B9\u4F4D\u56FE\u7247\u6682\u65F6\u4E0D\u53EF\u7528' },
            React.createElement("div", { className: 'paper pair' },
                React.createElement("img", { alt: '\u539F\u795E\u5B98\u65B9\u5730\u56FE\u4E8C\u7EF4\u7801', src: fileUrl, width: '184', height: '184' }),
                React.createElement("div", null,
                    React.createElement("h3", null, "\u957F\u6309\u8BC6\u522B\u4E8C\u7EF4\u7801\uFF0C\u6253\u5F00\u539F\u795E\u5730\u56FE"),
                    React.createElement("p", null,
                        "\u5728\u5730\u56FE\u7684\u7B5B\u9009\u680F\u641C\u7D22\u300C",
                        resource,
                        "\u300D\uFF0C\u52FE\u9009\u8D44\u6E90\u67E5\u770B\u5206\u5E03\u3002"),
                    React.createElement("small", null, "act.mihoyo.com")))),
        users.length > 0 && (React.createElement(Section, { title: '\u7A81\u7834\u9700\u8981\u8BE5\u7279\u4EA7\u7684\u89D2\u8272' },
            React.createElement("div", { className: 'roster' }, users.map(c => (React.createElement("div", { key: c.id },
                React.createElement(Face, { name: c.name, src: c.faceImg, star: c.star }),
                React.createElement("b", null, c.name)))))))));
}

export { MapGuideCard as default, mapUsers };
