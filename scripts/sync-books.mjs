import { syncBooks } from '../lib/model/miao/wiki.js';
for (const channel of [68, 31]) {
  const report = await syncBooks(channel);
  console.log(report);
  if (report.ok !== report.total) process.exitCode = 1;
}
