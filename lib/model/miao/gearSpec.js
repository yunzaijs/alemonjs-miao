function gearSpec(token, rail) {
    const label = rail ? '叠影' : '精炼';
    let text = token.trim();
    let rank = 0, stage = '';
    for (let i = 0; i < 2; i++) {
        const refine = (rail ? /^(?:([一二三四五满\d])叠影?|叠影?([一二三四五满\d]))/ : /^(?:([一二三四五满\d])精炼?|精炼?([一二三四五满\d]))/).exec(text);
        const level = /^(\d{1,2}\+?)级/.exec(text);
        if (refine) {
            if (rank) {
                return '请只指定一次' + label + '等级。';
            }
            const digit = refine[1] || refine[2];
            rank = digit === '满' ? 5 : Number(digit) || '零一二三四五'.indexOf(digit);
            if (rank < 1 || rank > 5) {
                return label + '等级应为 1 至 5。';
            }
            text = text.slice(refine[0].length).trim();
        }
        else if (level) {
            if (stage) {
                return '请只指定一次装备等级。';
            }
            stage = level[1];
            text = text.slice(level[0].length).trim();
        }
        else {
            break;
        }
    }
    return { text, rank, stage };
}

export { gearSpec };
