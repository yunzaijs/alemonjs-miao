import { keys, packs, installed, installMaterials as installMaterials$1 } from '../../model/miao/materials.js';
import { createEvent, useMessage, getConfigValue, Format } from 'alemonjs';

var installMaterials = async (e) => {
    const event = createEvent({
        event: e,
        selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
    });
    const [message] = useMessage(event);
    const reply = (text) => {
        const format = Format.create();
        const md = Format.createMarkdown();
        md.addText(text);
        format.addMarkdown(md);
        return message.send({ format });
    };
    if (!event.IsMaster) {
        await reply('仅机器人主人可以安装素材。');
        return;
    }
    const arg = e.MessageText.split('安装素材').pop()?.trim();
    const choices = arg === '全部' ? keys : arg === '星铁' ? ['sr', 'icons'] : keys.filter(k => k === arg || packs[k].label === arg || (arg === '原神' && k === 'gs'));
    if (!choices.length) {
        await reply([
            '可选素材包',
            ...keys.map(k => packs[k].label + ' · ' + packs[k].size + ' MiB · ' + (installed(k) ? '已安装' : '未安装')),
            '发送 /喵喵安装素材 原神头像',
            '也可指定 星铁头像、星铁图标、星铁 或 全部'
        ].join('\n'));
        return;
    }
    const config = getConfigValue();
    const results = [];
    for (const key of choices) {
        if (!installed(key)) {
            await reply('正在安装' + packs[key].label + '，约 ' + packs[key].size + ' MiB');
        }
        try {
            results.push(await installMaterials$1(key, config?.['alemonjs-miao']?.githubMirrors));
        }
        catch (error) {
            logger.error('[miao] 安装素材失败', error);
            results.push(packs[key].label + '安装失败，请检查 GitHub 镜像、网络和 data 目录权限后重试');
        }
    }
    await reply(results.join('\n'));
};

export { installMaterials as default };
