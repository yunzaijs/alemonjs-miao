import { miaoRouteRules } from '../../constants/mihoyo.js';
import { rankRoom, resetZzzRank } from '../../model/miao/zzzRank.js';
import { resetRank, setRankConfig } from '../../model/miao/profileRank.js';
import { createEvent, useMessage, Format } from 'alemonjs';

var rankAdmin = async (e) => {
    const action = miaoRouteRules.rankAdmin.exec(e.MessageText)?.[1];
    if (!action) {
        return;
    }
    const event = createEvent({
        event: e,
        selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
    });
    const [message] = useMessage(event);
    const guildId = rankRoom(event);
    const isMaster = event.IsMaster;
    logger.debug('[rankAdmin] 进入', { guildId, isMaster });
    if (!guildId) {
        const md = Format.createMarkdown();
        md.addText('排名管理仅在群/频道内可用');
        const format = Format.create();
        format.addMarkdown(md);
        void message.send({ format });
        return;
    }
    if (!isMaster) {
        const md = Format.createMarkdown();
        md.addText('排名管理仅限机器人主人使用');
        const format = Format.create();
        format.addMarkdown(md);
        void message.send({ format });
        return;
    }
    const md = Format.createMarkdown();
    if (action === '重置') {
        const count = (await resetRank(guildId, null)) + (await resetZzzRank(event));
        md.addText(`已重置群内排名数据 (清除 ${count} 个榜单)`);
    }
    else {
        await setRankConfig(guildId, { status: action === '开启' ? 0 : 1 });
        md.addText(`已${action}群内排名功能`);
    }
    const format = Format.create();
    format.addMarkdown(md);
    await message.send({ format });
};

export { rankAdmin as default };
