import { randomBytes } from "node:crypto";
import { getIoRedis } from "@alemonjs/db";

// src/model/miao/confirmation.ts
function session(e, purpose, code) {
	if (!e.UserId) throw new Error("缺少操作人");
	return "data:alemonjs-miao:confirm:" + JSON.stringify([
		e.Platform,
		e.BotId ?? e.Target?.BotId,
		e.UserId,
		e.GuildId,
		e.ChannelId,
		e.name?.startsWith("private."),
		purpose,
		code
	]);
}
async function issueConfirmation(e, purpose, value, bytes = 6) {
	const code = randomBytes(bytes).toString("hex");
	await getIoRedis().setex(session(e, purpose, code), 60, value);
	return code;
}
async function consumeConfirmation(e, purpose, code) {
	const result = await getIoRedis().eval("local v=redis.call('get',KEYS[1]); redis.call('del',KEYS[1]); return v", 1, session(e, purpose, code));
	return typeof result === "string" ? result : null;
}

export { consumeConfirmation, issueConfirmation };