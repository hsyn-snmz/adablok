// Checks the interface languages:
// - every language has the same keys and the same {{values}},
// - every key used in the code exists,
// - no visible text is written directly in the code.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';

const problems = [];
const flat = (value, prefix = '') =>
  Object.entries(value).flatMap(([key, child]) =>
    typeof child === 'string' ? [[prefix + key, child]] : flat(child, `${prefix}${key}.`),
  );
const placeholders = (text) =>
  [...new Set([...text.matchAll(/{{\s*(\w+)/g)].map((match) => match[1]))].sort().join(',');

const folder = 'src/locales';
const languages = readdirSync(folder).filter((file) => file.endsWith('.json'));
const texts = new Map(
  languages.map((file) => [file, new Map(flat(JSON.parse(readFileSync(join(folder, file), 'utf8'))))]),
);
const reference = texts.get('en.json');
for (const [file, entries] of texts) {
  for (const [key, text] of reference) {
    if (!entries.has(key)) problems.push(`${file}: missing ${key}`);
    else if (placeholders(entries.get(key)) !== placeholders(text))
      problems.push(`${file}: other {{values}} in ${key}`);
  }
  for (const [key, text] of entries) {
    if (!reference.has(key)) problems.push(`${file}: ${key} is not in en.json`);
    if (text.trim() === '') problems.push(`${file}: ${key} is empty`);
  }
}

const TEXT_PROPS = new Set(['title', 'label', 'placeholder', 'alt', 'aria-label']);
const hasLetters = (text) => /\p{L}{2,}/u.test(text);
const files = readdirSync('src', { recursive: true })
  .map((file) => join('src', file))
  .filter((file) => /\.tsx?$/.test(file));
for (const file of files) {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  // Words printed on the parts themselves (UNO, GND) are part of the drawing.
  const isArt = /[\\/](board-)?art(-\w+)?\.tsx$/.test(file);
  const report = (node, message) => {
    const { line } = source.getLineAndCharacterOfPosition(node.getStart());
    problems.push(`${file}:${line + 1}: ${message}`);
  };
  const visit = (node) => {
    if (!isArt && ts.isJsxText(node) && hasLetters(node.text)) report(node, `text in code: ${node.text.trim()}`);
    if (!isArt && ts.isJsxAttribute(node) && TEXT_PROPS.has(node.name.getText()) && node.initializer) {
      if (ts.isStringLiteral(node.initializer) && hasLetters(node.initializer.text)) {
        report(node, `text in code: ${node.initializer.text}`);
      }
    }
    if (ts.isCallExpression(node) && /^(i18n\.)?t$/.test(node.expression.getText())) {
      const key = node.arguments[0];
      if (key && ts.isStringLiteral(key)) {
        const known = reference.has(key.text) || reference.has(`${key.text}_other`);
        if (!known) report(node, `unknown key ${key.text}`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Languages are complete: ${languages.join(', ')} (${reference.size} texts)`);
