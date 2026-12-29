import { guideRequest } from './characterGuide.js';
import { findAliases } from './roleAlias.js';
import { miaoRouteRules } from '../../constants/mihoyo.js';

const usage = '例如 /养成计算 刻晴 等级90 天赋10/9/10，或 /养成计算 雾切 50-80+。';
function growthRequest(text) {
    const input = miaoRouteRules.growthPrefix.exec(text)?.groups?.input?.trim();
    if (!input || /^(帮助|说明)$/.test(input)) {
        return usage;
    }
    const pair = /^(.+?)(?:\s+|(?=等级|天赋)|$)(.*)$/.exec(input);
    if (!pair) {
        return usage;
    }
    const [, subject, rest] = pair;
    if (!rest && /^(等级|天赋)/.test(subject)) {
        return usage;
    }
    const m = /^(?:等级\s*)?(?:(\d{1,2}\+?)\s*[-~至到]\s*)?(\d{1,2}\+?)?\s*(?:天赋\s*(\d{1,2}(?:[\s,，/]+\d{1,2}){0,2}))?$/.exec(rest.trim());
    if (!m || (m[1] && !m[2]) || (/等级/.test(rest) && !m[2])) {
        return usage;
    }
    const [, start, end, skill] = m;
    const name = findAliases(subject, 'gs', [])[0]?.name ?? subject;
    const request = guideRequest('/原神' + name + '素材');
    if (!request) {
        if (skill) {
            return '没有找到该原神角色。' + usage;
        }
        const term = subject.replace(/武器$/, '');
        if (!term) {
            return usage;
        }
        return { kind: 'weapon', text: '/原神' + term + '武器养成' + (start ? start + '到' : '') + (end ?? '') };
    }
    const talents = skill?.split(/[\s,，/]+/) ?? [];
    if (talents.length === 2) {
        return '天赋请填一个统一等级或按普攻、战技、爆发填写三个等级。';
    }
    const onlySkills = !!skill && !end;
    const from = start ?? (onlySkills ? '90' : '1');
    const target = end ?? '90';
    const skills = talents.length === 3 ? talents : Array(3).fill(talents[0] ?? (end ? '1' : '10'));
    return {
        kind: 'role',
        name: request.name,
        onlySkills,
        explicit: !!start,
        levelOnly: !!end && !skill,
        args: from + ' 1 1 1 1 到 ' + target + ' 1 ' + skills.join(' ')
    };
}

export { growthRequest };
