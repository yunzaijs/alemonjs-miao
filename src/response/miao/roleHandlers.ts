export const roleHandlers = {
  roleSample: () => import('@src/response/miao/roleSample'),
  equipmentAlias: () => import('@src/response/miao/equipmentAlias'),
  atlas: () => import('@src/response/miao/atlas'),
  growth: () => import('@src/response/miao/growth'),
  communityGuide: () => import('@src/response/miao/communityGuide'),
  profileDetail: () => import('@src/response/miao/profileDetail'),
  rankList: () => import('@src/response/miao/rankList'),
  voice: () => import('@src/response/miao/voice'),
  banner: () => import('@src/response/miao/banner')
};
