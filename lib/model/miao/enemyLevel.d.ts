import { getIoRedis } from '@alemonjs/db';
import type { Scope } from './profileBackup.js';
export declare function validLevel(level: number): boolean;
export declare function levelKey(scope: Scope): string;
export declare function enemyPreference(scope: Scope, op?: string, store?: Pick<ReturnType<typeof getIoRedis>, 'get' | 'set' | 'del'>): Promise<number>;
export declare function targetLevel(scope: Scope, game: string): 80 | Promise<number>;
