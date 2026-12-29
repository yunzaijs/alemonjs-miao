import { isStarRailCharacterQuery } from "../constants/mihoyo.js";
import { resolveGame } from "alemonjs-mhy";

// src/response/mw.ts
/**
* miao 局部中间件
* 从 mhy 模块引入 resolveGame，挂载 e.miao 上下文供子路由使用
*/
var mw_default = (e) => {
	const text = e.MessageText ?? "";
	const game = isStarRailCharacterQuery(text) ? "sr" : resolveGame(text);
	if (!Object.hasOwn(e, "miao")) Object.defineProperty(e, "miao", {
		value: { game },
		writable: false,
		configurable: false,
		enumerable: true
	});
	return true;
};

export { mw_default as default };