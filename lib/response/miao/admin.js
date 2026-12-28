import AdminSettingsCard from '../../img/views/AdminSettingsCard.js';
import { createEvent, useMessage, Format } from 'alemonjs';
import { renderComponentIsHtmlToBuffer } from 'jsxp';

function mapCfgType(raw) {
    if (/面板|profile/.test(raw)) {
        return 'profile';
    }
    if (/排行|rank/.test(raw)) {
        return 'rank';
    }
    if (/系统|sys/.test(raw)) {
        return 'sys';
    }
    return '';
}
const UPDATE_LOG = ['【Miao AlemonJS 更新日志】', '', 'v0.0.1 — 初始版本', '· 全部卡片适配 AlemonJS + jsxp 渲染'].join('\n');
var admin = async (e) => {
    const event = createEvent({
        event: e,
        selects: ['private.message.create', 'message.create', 'interaction.create', 'private.interaction.create']
    });
    const [message] = useMessage(event);
    if (e.MessageText.endsWith('更新日志')) {
        const format = Format.create();
        format.addText(UPDATE_LOG);
        await message.send({ format });
        return;
    }
    const cfgType = mapCfgType(e.MessageText);
    const cardData = { type: cfgType };
    const img = await renderComponentIsHtmlToBuffer(AdminSettingsCard, { data: cardData });
    const format = Format.create();
    if (typeof img === 'boolean') {
        const md = Format.createMarkdown();
        md.addText('[设置] 图片渲染失败');
        format.addMarkdown(md);
    }
    else {
        format.addImage(img);
    }
    await message.send({ format });
};

export { admin as default };
