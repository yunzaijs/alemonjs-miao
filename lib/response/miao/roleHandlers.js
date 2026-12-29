// src/response/miao/roleHandlers.ts
const roleHandlers = {
	roleSample: () => import("./roleSample.js"),
	equipmentAlias: () => import("./equipmentAlias.js"),
	atlas: () => import("./atlas.js"),
	growth: () => import("./growth.js"),
	communityGuide: () => import("./communityGuide.js"),
	profileDetail: () => import("./profileDetail.js"),
	rankList: () => import("./rankList.js"),
	voice: () => import("./voice.js"),
	banner: () => import("./banner.js")
};

export { roleHandlers };