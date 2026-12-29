import router_default from "./router.js";

// src/index.ts
var src_default = defineChildren({
	register() {
		return { responseRouter: router_default };
	},
	onCreated() {
		logger.info("Miao Plugin Server Done");
	}
});

export { src_default as default };