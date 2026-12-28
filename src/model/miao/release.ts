import { createRequire } from 'node:module';
const { name, version, author } = createRequire(import.meta.url)('alemonjs-miao/package') as { name: string; version: string; author: string };

export const release = { name, version, author, description: '角色面板 · 养成图鉴 · 抽卡分析 · 社区排行' };
