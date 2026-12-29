// Read literal tables only. Never import or execute the reference plugin.
import ts from 'typescript';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const root = process.argv[2];
if (!root) throw Error('node scripts/sync-equipment-aliases.mjs /path/to/miao-plugin');
const output = {};
for (const game of ['gs', 'sr']) {
  const file = join(root, 'resources', 'meta-' + game, 'weapon', 'alias.js');
  const ast = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest);
  if (ast.parseDiagnostics.length) throw Error('Invalid alias module ' + game);
  const items = new Map();
  for (const s of ast.statements) {
    if (!ts.isVariableStatement(s)) continue;
    for (const d of s.declarationList.declarations) {
      if (!['abbr', 'alias', 'aliasCfg'].includes(d.name.text)) continue;
      if (!ts.isObjectLiteralExpression(d.initializer)) throw Error('Not a literal table');
      for (const p of d.initializer.properties) {
        if (!ts.isPropertyAssignment(p) || !p.name.text || !ts.isStringLiteral(p.initializer)) throw Error(p.getText(ast).slice(0, 80));
        const name = p.name.text.trim();
        if (!items.has(name)) items.set(name, new Set());
        for (const part of p.initializer.text.split(/[,，]/)) {
          const word = part.trim();
          if (word && word !== name) items.get(name).add(word);
        }
      }
    }
  }
  if (!items.size) throw Error('Missing entries ' + game);
  output[game] = Object.fromEntries([...items].filter(([, a]) => a.size).map(([name, words]) => [name, [...words]]));
  console.log(game, Object.keys(output[game]).length, Object.values(output[game]).flat().length);
}
writeFileSync(new URL('../src/assets/character/equipmentAliases.json', import.meta.url), JSON.stringify(output, null, 2) + '\n');
