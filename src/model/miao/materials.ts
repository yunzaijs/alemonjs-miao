import * as legacy from './legacyMaterials.js';
type Service = typeof legacy & { reportMissing?: (feature: string, game: string, type: string, name?: string, id?: string | number) => void };
export type Pack = legacy.Pack;
export let sharedMaterials: Service | undefined;
export let {
  packs,
  keys,
  currentPack,
  installed,
  publishedPack,
  artwork,
  imageData,
  resolveIcon,
  sources,
  checkMaterials,
  bundled,
  materialFailure,
  installMaterials,
  uninstallMaterials,
  materialSelection
} = legacy;

// 由插件入口注入，独立加载素材模块不初始化宿主日志和网络。
export function connectMaterials(mhy: object) {
  const api = Reflect.get(mhy, 'mihoyoMaterials') as Service | undefined;

  if (!api?.artwork || !api.installMaterials) {
    return;
  }
  sharedMaterials = api;
  ({
    packs,
    keys,
    currentPack,
    installed,
    publishedPack,
    artwork,
    imageData,
    resolveIcon,
    sources,
    checkMaterials,
    bundled,
    materialFailure,
    installMaterials,
    uninstallMaterials,
    materialSelection
  } = api);
}
