import { legacyMaterials_exports } from "./legacyMaterials.js";

// src/model/miao/materials.ts
let sharedMaterials;
let { packs, keys, currentPack, installed, publishedPack, artwork, imageData, resolveIcon, sources, checkMaterials, bundled, materialFailure, installMaterials, uninstallMaterials, materialSelection } = legacyMaterials_exports;
function connectMaterials(mhy) {
	const api = Reflect.get(mhy, "mihoyoMaterials");
	if (!api?.artwork || !api.installMaterials) return;
	sharedMaterials = api;
	({packs, keys, currentPack, installed, publishedPack, artwork, imageData, resolveIcon, sources, checkMaterials, bundled, materialFailure, installMaterials, uninstallMaterials, materialSelection} = api);
}

export { artwork, bundled, checkMaterials, connectMaterials, currentPack, imageData, installMaterials, installed, keys, materialFailure, materialSelection, packs, publishedPack, resolveIcon, sharedMaterials, sources, uninstallMaterials };