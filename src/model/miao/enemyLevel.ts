import { getIoRedis } from '@alemonjs/db';
import type { Scope } from './profileBackup.js';
import { defaultEnemy } from './damage.js';
export function validLevel(level: number) {
  return Number.isInteger(level) && level >= 1 && level <= 999;
}
export function levelKey(scope: Scope) {
  return 'data:alemonjs-miao:gs:enemy-level:' + JSON.stringify([scope.Platform, scope.BotId ?? '', scope.UserId]);
}
export async function enemyPreference(scope: Scope, op = '', store: Pick<ReturnType<typeof getIoRedis>, 'get' | 'set' | 'del'> = getIoRedis()) {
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
export function targetLevel(scope: Scope, game: string) {
  if (game === 'sr') {
    return 80;
  }

  return enemyPreference(scope).catch(() => defaultEnemy);
}
