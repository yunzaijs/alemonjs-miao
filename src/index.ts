import { connectMaterials } from './model/miao/materials.js';
import * as mhy from 'alemonjs-mhy';
import router from './router';

// ─── 模块注册 ────────────────────────────────────────

connectMaterials(mhy);
export default defineChildren({
  register() {
    return {
      responseRouter: router
    };
  },
  onCreated() {
    if (typeof Reflect.get(mhy, 'prepareMihoyoIcons') !== 'function') {
      logger.warn('[miao] 当前 alemonjs-mhy 缺少在线补图接口，请按喵喵安装说明升级米哈游插件');
    }
    logger.info('Miao Plugin Server Done');
  }
});
