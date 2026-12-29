import { getIoRedis } from '@alemonjs/db';
import { defaultEnemy } from './damage.js';

function validLevel(level) {
    return Number.isInteger(level) && level >= 1 && level <= 999;
}
function levelKey(scope) {
    return 'data:alemonjs-miao:gs:enemy-level:' + JSON.stringify([scope.Platform, scope.BotId ?? '', scope.UserId]);
}
async function enemyPreference(scope, op = '', store = getIoRedis()) {
    const key = levelKey(scope);
    if (!scope.UserId || !scope.Platform) {
        throw Error('缺少用户身份');
    }
    if (op === '重置' || op === '默认') {
        await store.del(key);
        return defaultEnemy;
    }
    if (op) {
        const value = Number(op);
        if (!validLevel(value)) {
            throw Error('无效等级');
        }
        await store.set(key, String(value));
        return value;
    }
    const value = Number(await store.get(key));
    return validLevel(value) ? value : defaultEnemy;
}
function targetLevel(scope, game) {
    if (game === 'sr') {
        return 80;
    }
    return enemyPreference(scope).catch(() => defaultEnemy);
}

export { enemyPreference, levelKey, targetLevel, validLevel };
