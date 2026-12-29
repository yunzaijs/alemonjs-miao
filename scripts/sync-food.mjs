// 复用 sync-quiz-special 的 MIT 数据包，只导出食材、星级和用途。
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const root = process.argv[2];
const read = file => JSON.parse(readFileSync(join(root, file), 'utf8'));
const pkg = read('package.json');
if (pkg.name !== 'genshin-db' || pkg.license !== 'MIT') throw Error('Expected genshin-db MIT');
const foods = Object.values(read('src/min/data.min.json').data.ChineseSimplified.foods).map(x => ({
  name: x.name,
  star: x.rarity,
  kind: x.filterText,
  chef: x.characterName ?? '',
  recipe: (x.ingredients ?? []).map(y => ({ name: y.name, num: y.count }))
}));
if (!foods.length || foods.some(x => !x.name || x.recipe.some(y => !y.name || !(y.num > 0)))) throw Error('Invalid food');
writeFileSync('src/assets/gs/food.json', JSON.stringify({ source: 'genshin-db ' + pkg.version, foods }) + '\n');
console.log(foods.length, foods.filter(x => x.recipe.length).length);
