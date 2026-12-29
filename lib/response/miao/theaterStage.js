import { createEvent } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';
import * as mhy from 'alemonjs-mhy';
import { miaoRouteRules } from '../../constants/mihoyo.js';
import { theaterStage as theaterStage$1 } from '../../model/miao/theaterStage.js';
import TheaterStageCard from '../../img/views/TheaterStageCard.js';
import { libraryReply } from './libraryReply.js';

var theaterStage = (e) => {
    const event = createEvent({ event: e, selects: ['message.create', 'private.message.create', 'interaction.create', 'private.interaction.create'] });
    const d = theaterStage$1(miaoRouteRules.theaterStage.exec(e.MessageText?.trim() ?? '')?.groups?.month);
    const help = ['喵喵帮助', '/喵喵帮助'];
    if (typeof d === 'string') {
        return libraryReply(event, false, [help], d);
    }
    const buttons = [];
    if (d.previous) {
        buttons.push(['上期', '/原神' + d.previous + '剧诗舞台']);
    }
    if (d.next) {
        buttons.push(['下期', '/原神' + d.next + '剧诗舞台']);
    }
    if (typeof Reflect.get(mhy, 'sendMihoyoCard') === 'function') {
        buttons.push(['我的练度', '/原神' + d.month + '剧诗练度统计'], ['本期战绩', '/原神剧诗']);
    }
    buttons.push(help);
    return libraryReply(event, renderComponentIsHtmlToBuffer(TheaterStageCard, { data: d }), buttons, [d.month + ' 剧诗舞台', ...d.rows.map(r => r.title + ' Lv.' + r.level + ' ' + r.enemies.join('、'))].join('\n'));
};

export { theaterStage as default };
