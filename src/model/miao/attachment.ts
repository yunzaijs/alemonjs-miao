export async function readAttachment(url: string, maxMB: 2 | 5) {
  const limit = maxMB * 1024 * 1024;
  const target = new URL(url.startsWith('//') ? 'https:' + url : url);

  if (
    target.protocol !== 'https:' ||
    target.username ||
    target.password ||
    target.port ||
    !/(?:^|\.)qpic\.cn$|^(?:multimedia\.nt\.qq\.com|cdn\.discordapp\.com|media\.discordapp\.net|qqbot\.ugc\.qq\.com)$/.test(target.hostname)
  ) {
    throw Error('不支持该附件来源');
  }
  const response = await fetch(target, { redirect: 'error', signal: AbortSignal.timeout(10000) });
  const reader = response.body?.getReader();

  if (!reader || !response.ok || Number(response.headers.get('content-length')) > limit) {
    await reader?.cancel();
    throw Error('附件无法读取或超过 ' + maxMB + ' MB');
  }
  const pieces: Uint8Array[] = [];
  let length = 0;

  for (;;) {
    const chunk = await reader.read();

    if (chunk.done) {
      break;
    }
    length += chunk.value.length;
    if (length > limit) {
      await reader.cancel();
      throw Error('附件超过 ' + maxMB + ' MB');
    }
    pieces.push(chunk.value);
  }

  return Buffer.concat(pieces);
}

export async function readArchiveFile(files: { Type: string; FileName?: string; FileSize?: number; Url?: string }[]) {
  const item = files[0];

  if (files.length !== 1 || item.Type !== 'file' || !item.Url || !item.FileName?.toLowerCase().endsWith('.json') || (item.FileSize ?? 0) > 2097152) {
    throw Error('file');
  }
  const data = await readAttachment(item.Url, 2);
  const value = new TextDecoder('utf-8', { fatal: true }).decode(data).trim();

  if (!/^[{[]/.test(value)) {
    throw Error('json');
  }

  return value;
}
