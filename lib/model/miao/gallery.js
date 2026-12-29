import { readAttachment } from "./attachment.js";
import { validateArt } from "./panelCover.js";
import { randomBytes } from "node:crypto";
import { getIoRedis } from "@alemonjs/db";

// src/model/miao/gallery.ts
async function submitArt(key, owner, url) {
	const redis = getIoRedis();
	const throttle = "data:alemonjs-miao:gallery-rate:" + JSON.stringify(owner);
	if (!await redis.set(throttle, "1", "EX", 60, "NX")) return "请一分钟后再投稿。";
	if (await redis.exists(key + ":pending")) return "该角色还有待审核投稿。";
	const data = await readAttachment(url, 2);
	const type = await validateArt(data, true);
	const item = {
		owner,
		id: randomBytes(6).toString("hex"),
		bytes: data.toString("base64"),
		type
	};
	return await redis.set(key + ":pending", JSON.stringify(item), "EX", 86400, "NX") ? "已提交审核 · " + item.id + "，待审保留一天，审核通过后公开 30 天。" : "当前有其他待审核投稿。";
}
async function readArt(key, pending = false) {
	const raw = await getIoRedis().get(key + (pending ? ":pending" : ":public"));
	return raw ? JSON.parse(raw) : void 0;
}
const change = `
for i=1,2 do
 local raw=redis.call('GET',KEYS[i])
 if raw then
  local x=cjson.decode(raw)
  if ARGV[1]=='撤回投稿' and x.owner==ARGV[2] and x.id==ARGV[3] then return redis.call('DEL',KEYS[i]) end
  if ARGV[4]=='1' and x.id==ARGV[3] then
    if i==1 and ARGV[1]=='通过投稿' then
     redis.call('SET',KEYS[2],raw,'EX',2592000)
     return redis.call('DEL',KEYS[1])
    end
    if (i==1 and ARGV[1]=='拒绝投稿') or (i==2 and ARGV[1]=='下架投稿') then return redis.call('DEL',KEYS[i]) end
  end
 end
end
return 0`;
async function reviewArt(key, op, owner, id, master) {
	return Number(await getIoRedis().eval(change, 2, key + ":pending", key + ":public", op, owner, id, master ? "1" : "0")) === 1;
}

export { readArt, reviewArt, submitArt };