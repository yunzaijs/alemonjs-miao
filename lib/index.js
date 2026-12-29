import { connectMaterials } from "./model/miao/materials.js";
import router_default from "./router.js";
import * as mhy from "alemonjs-mhy";

// src/index.ts
connectMaterials(mhy);
var src_default = defineChildren({
	register() {
		return { responseRouter: router_default };
	},
	onCreated() {
		if (typeof Reflect.get(mhy, "prepareMihoyoIcons") !== "function") logger.warn("[miao] 当前 alemonjs-mhy 缺少在线补图接口，请按喵喵安装说明升级米哈游插件");
		logger.info("Miao Plugin Server Done");
	}
});

export { src_default as default };