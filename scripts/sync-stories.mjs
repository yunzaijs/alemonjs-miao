import { syncEntries } from '../lib/model/miao/wiki.js';
import { storyBody } from '../lib/model/miao/stories.js';
for (const channel of [25, 18]) {
  const result = await syncEntries(channel, (id, local) => storyBody(channel, id, '', local));
  console.log(result);
  if (result.ok !== result.total) process.exitCode = 1;
}
