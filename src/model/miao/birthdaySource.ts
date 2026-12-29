export type Greeting = { name: string; date: string; post: string; url: string };
type Publication = {
  post?: { uid?: string; subject?: string; post_id?: string; game_id?: number; created_at?: number };
  image_list?: { url: string; width: number; height: number; is_deleted?: boolean }[];
};
const official = '75276539';

export function parseGreeting({ post, image_list: images }: Publication): Greeting | undefined {
  if (String(post?.uid) !== official || Number(post?.game_id) !== 2 || !post?.created_at || !/^\d{5,15}$/.test(String(post.post_id))) {
    return;
  }
  const name = post.subject?.replace(/[“”"'‘’「」]/g, '').match(/^([\u3400-\u9fff·]{1,12})生日快乐(?:\s|[！!|｜]|$)/)?.[1];
  const img = images?.find(
    i => !i.is_deleted &&
      i.width >= 640 &&
      i.height >= 640 &&
      i.width / i.height >= 0.65 &&
      i.width / i.height <= 1.65 &&
      /^https:\/\/upload-bbs\.(?:miyoushe|mihoyo)\.com\/upload\/[\d/]+\/75276539\/[\w.-]+\.(?:jpe?g|png|webp)$/i.test(i.url)
  );

  if (!name || !img) {
    return;
  }

  return { name, date: new Date(post.created_at * 1000 + 8 * 3600000).toISOString().slice(0, 10), post: String(post.post_id), url: img.url };
}
export async function greetingPage(offset = '') {
  const response = await fetch(
    'https://bbs-api.miyoushe.com/post/wapi/userPost?uid=' + official + '&page_size=20' + (offset ? '&offset=' + encodeURIComponent(offset) : ''),
    { signal: AbortSignal.timeout(5000), redirect: 'error' }
  );

  if (!response.ok) {
    throw Error('官方帖子暂不可用');
  }
  const { data, retcode } = await response.json();

  if (retcode !== 0 || !Array.isArray(data?.list) || !data.list.length) {
    throw Error('未获取到官方帖子');
  }
  const items: Publication[] = data.list;

  return {
    rows: items.map(parseGreeting).filter((x): x is Greeting => !!x),
    next: !data.is_last && /^\d+$/.test(data.next_offset) ? String(data.next_offset) : '',
    oldest: Math.min(...items.map(x => x.post?.created_at ?? Infinity)) * 1000
  };
}
