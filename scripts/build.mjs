// lvyjs 0.3 的 CLI 没有传递编译子进程的退出码，测试可能误用旧版 lib。
import { buildAndRun, initConfig } from 'lvyjs';

await initConfig();
await buildAndRun();
