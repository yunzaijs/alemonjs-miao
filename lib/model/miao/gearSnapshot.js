import { randomBytes } from 'node:crypto';
import { promisify } from 'node:util';
import { gunzip, gzip } from 'node:zlib';
import { getIoRedis } from '@alemonjs/db';
import { profileKey, confirmVersion, swap } from './profileBackup.js';
import { fetchProfile } from './enka.js';

const pack = promisify(gzip), unpack = promisify(gunzip);
const maxSize = 8 * 1024 * 1024;
function frame(profile) {
    const avatars = profile.avatars.map(a => ({
        ...a,
        icon: '',
        sideIcon: '',
        weapon: a.weapon ? { ...a.weapon, icon: '' } : undefined,
        artifacts: a.artifacts?.map(x => ({ ...x, icon: '' }))
    }));
    return { at: profile.updateTime, avatars };
}
function equipment(a, pos) {
    return pos === 0 ? a.weapon : a.artifacts?.find(x => x.pos === pos);
}
function identity(x) {
    if (!x) {
        return '';
    }
    if (!('pos' in x)) {
        return JSON.stringify([x.name, x.level, x.affix, x.rarity]);
    }
    return JSON.stringify([x.pos, x.name, x.setName, x.level, x.rarity, x.mainKey, x.mainValue, x.subStats.map(s => s.key + '=' + s.value).sort()]);
}
function gearChanges(before, now) {
    return before.map(a => {
        const current = now.find(x => x.id === a.id);
        const changes = [];
        if (current) {
            for (let pos = 0; pos <= 5; pos++) {
                const target = equipment(a, pos), worn = equipment(current, pos);
                const id = identity(target);
                if (id === identity(worn)) {
                    continue;
                }
                const holders = id ? now.filter(x => x.id !== a.id && identity(equipment(x, pos)) === id).map(x => x.name) : [];
                changes.push({ pos, target, worn, holders });
            }
        }
        return { name: a.name, rarity: a.rarity, id: a.id, visible: !!current, changes };
    });
}
function gearText(x, names, detail, other) {
    if (!x) {
        return '空槽';
    }
    const label = (name) => names[name] || name || '未知装备';
    if (!('pos' in x)) {
        return label(x.name) + ' Lv.' + x.level + ' 精' + x.affix;
    }
    const item = label(x.setName) + ' +' + x.level + ' · ' + x.mainName + x.mainValue;
    const stats = detail ? x.subStats : other && 'pos' in other ? x.subStats.filter(s => !other.subStats.some(t => t.key === s.key && t.value === s.value)) : [];
    return stats.length ? item + ' · ' + stats.map(s => s.name + s.value).join(' / ') : item;
}
function changed(prev, now) {
    return gearChanges(prev.avatars, now.avatars).some(a => a.changes.length > 0);
}
function valid(profile, uid) {
    return profile?.uid === uid && !!profile.avatars.length && profile.avatars.every(a => !!a.weapon || !!a.artifacts?.length);
}
async function read(scope, uid) {
    const key = profileKey(scope, 'gs', uid, 'gear-snapshot');
    const db = getIoRedis(), raw = await db.get(key);
    const archive = raw ? JSON.parse((await unpack(Buffer.from(raw, 'base64'), { maxOutputLength: maxSize })).toString()) : { list: [] };
    const token = (action) => confirmVersion(key, raw, action);
    async function write(getUid) {
        const json = JSON.stringify(archive);
        if (Buffer.byteLength(json) > maxSize) {
            return '快照空间已满，请先清理旧快照。';
        }
        const next = archive.list.length || archive.last ? (await pack(json)).toString('base64') : '';
        if ((await getUid()) !== uid) {
            return '当前 UID 已切换，请重新操作。';
        }
        if (Number(await db.eval(swap, 1, key, raw ?? '', next)) !== 1) {
            return '快照已变化，请重新查询。';
        }
        return '';
    }
    return { archive, write, token };
}
function create(data, name, auto = false) {
    return { ...data, name, auto, id: randomBytes(6).toString('hex') };
}
async function latestGrowthAvatar(scope, getUid, name) {
    const uid = await getUid();
    if (!uid) {
        return;
    }
    const { archive } = await read(scope, uid);
    const item = archive.last?.avatars.find(a => a.name === name);
    if (item && (await getUid()) === uid) {
        return { avatar: item, at: archive.last?.at, uid };
    }
}
async function autoSnapshot(scope, profile, getUid) {
    const uid = profile.uid;
    if (!valid(profile, uid) || (await getUid()) !== uid) {
        return;
    }
    const { archive, write } = await read(scope, uid);
    const now = frame(profile), prev = archive.last;
    const last = archive.list.find(s => s.auto);
    if (prev &&
        changed(prev, now) &&
        (!last || changed(last, prev) || last.avatars.length !== prev.avatars.length || last.avatars.some(a => !prev.avatars.some(b => b.id === a.id)))) {
        const snapshot = create(prev, '自动-' + prev.at.replace(/\D/g, '').slice(-12), true);
        if (archive.list.some(s => s.name === snapshot.name)) {
            snapshot.name += '-' + snapshot.id.slice(0, 4);
        }
        archive.list.unshift(snapshot);
        let count = 0;
        archive.list = archive.list.filter(s => !s.auto || ++count <= 5);
    }
    archive.last = now;
    return write(getUid);
}
function findSnapshot(list, input) {
    return !input || input === '最新'
        ? list[0]
        : /^#?\d+$/.test(input)
            ? list[Number(input.replace('#', '')) - 1]
            : list.find(s => s.name === input || '@' + s.id === input);
}
async function snapshot(scope, getUid, op, args, fetcher = fetchProfile) {
    const uid = await getUid();
    if (!uid || !/^\d{9,10}$/.test(uid)) {
        return { kind: 'uid' };
    }
    const { archive, write, token } = await read(scope, uid);
    const list = archive.list;
    const parts = args
        .trim()
        .split(/[\s,，、/]+/)
        .filter(Boolean);
    const confirming = op.startsWith('确认');
    const code = confirming ? parts.pop() : '';
    const selector = parts.shift() ?? '';
    let notice = '';
    if (/保存|创建|新建|覆盖/.test(op)) {
        const name = selector || '手动-' + new Date().toISOString().replace(/\D/g, '').slice(2, 14);
        if (parts.length || !/^[\p{L}\p{N}_·-]{1,20}$/u.test(name) || /^\d+$|^(全部|最新|详细|精简|紧凑|卡片|确认|自动-.*|第\d+页)$/.test(name)) {
            return '快照名限 1 至 20 个文字、字母、数字、点号或短横线，不能使用纯数字或保留名称。';
        }
        const old = list.find(s => s.name === name);
        const confirmation = token('覆盖' + name);
        if (confirming && (!old || confirmation !== code)) {
            return '快照或 UID 已变化，请重新确认覆盖。';
        }
        if (old && !confirming) {
            return { kind: 'confirm', uid, label: '覆盖', name, command: '/原神确认覆盖快照 ' + name + ' ' + confirmation };
        }
        if (!old && list.filter(s => !s.auto).length >= 50) {
            return '已保存 50 份手动快照，请先删除旧快照。';
        }
        const profile = await fetcher(uid, 'gs');
        if (!valid(profile, uid)) {
            return '展示柜或装备数据不完整，未保存。';
        }
        const data = frame(profile);
        const item = create(data, name);
        archive.list = [item, ...list.filter(s => s !== old)];
        archive.last = data;
        const error = await write(getUid);
        if (error) {
            return error;
        }
        notice = (old ? '已覆盖' : '已保存') + '「' + name + '」';
    }
    else if (/删除|移除|清除/.test(op)) {
        const all = op.includes('全部') || selector === '全部';
        if (!list.length && !(all && archive.last)) {
            return '当前 UID 没有装备快照。';
        }
        const item = findSnapshot(list, selector);
        if (parts.length || (!all && (!selector || !item)) || (op.includes('全部') && selector)) {
            return '请指定快照编号或名称。删除全部请发送 /原神删除全部快照。';
        }
        const id = all ? '全部' : '@' + item.id;
        const confirmation = token('删除' + id);
        if (!confirming) {
            return {
                kind: 'confirm',
                uid,
                label: '删除',
                name: all ? '全部 ' + list.length + ' 份快照与更新基线' : item.name,
                command: '/原神确认删除快照 ' + id + ' ' + confirmation
            };
        }
        if (code !== confirmation) {
            return '快照或 UID 已变化，请重新确认删除。';
        }
        archive.list = all ? [] : list.filter(s => s !== item);
        if (!archive.list.length) {
            delete archive.last;
        }
        const error = await write(getUid);
        if (error) {
            return error;
        }
        notice = all ? '已删除全部装备快照' : '已删除「' + item.name + '」';
    }
    else if (/对比|还原|面板|圣遗物|伤害/.test(op)) {
        if (!list.length) {
            return '当前 UID 没有装备快照，请先保存。';
        }
        const selected = findSnapshot(list, selector);
        const useLatest = !selected && (/^(详细|精简|卡片|紧凑)$/.test(selector) || list[0].avatars.some(a => a.name === selector || a.abbr === selector));
        const item = useLatest ? list[0] : selected;
        if (useLatest) {
            parts.unshift(selector);
        }
        if (!item) {
            return '未找到指定快照，请查看快照列表。';
        }
        const detail = parts.some(s => /^(详细|卡片)$/.test(s));
        const filters = parts.filter(s => !/^(详细|卡片|紧凑|精简)$/.test(s));
        const avatars = item.avatars.filter(a => !filters.length || filters.includes(a.name) || filters.includes(a.abbr));
        if (filters.some(s => !avatars.some(a => a.name === s || a.abbr === s))) {
            return '快照中没有该角色。可选 ' + item.avatars.map(a => a.name).join('、');
        }
        if (/对比|还原/.test(op)) {
            const now = await fetcher(uid, 'gs');
            if (!valid(now, uid)) {
                return '当前展示柜或装备不完整，请稍后重试。';
            }
            if ((await getUid()) !== uid) {
                return '当前 UID 已切换，请重新操作。';
            }
            return { kind: 'diff', uid, item, detail, filters, rows: gearChanges(avatars, now.avatars) };
        }
        if ((await getUid()) !== uid) {
            return '当前 UID 已切换，请重新操作。';
        }
        return { kind: 'view', uid, item, avatars };
    }
    else if (args) {
        return '查看列表请发送 /原神装备快照。';
    }
    if ((await getUid()) !== uid) {
        return '当前 UID 已切换，请重新操作。';
    }
    return { kind: 'list', uid, notice, baseline: !!archive.last, list: archive.list };
}

export { autoSnapshot, findSnapshot, gearChanges, gearText, latestGrowthAvatar, snapshot };
