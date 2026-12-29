export const iconPattern = /^icon\/(skill|item)\/[a-zA-Z0-9_]+\.png$/;
export const facePattern = /^face\/[^/\\:]+\.webp$/u;

// 旧版星铁包有部分 .webp 实为 PNG，保留原始字节并按文件头设置 MIME。
export function materialFormat(data: Buffer, icons: boolean) {
  if (data.length < 24 || data.length > 8 * 1024 * 1024) {
    return;
  }
  if (data.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') {
    return 'png';
  }
  if (!icons && data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP') {
    return 'webp';
  }
}
