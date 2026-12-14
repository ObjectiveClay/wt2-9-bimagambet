import { readFile } from 'node:fs/promises';
import { STUDENT } from './student.js';

const escapeHtml = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const round = (n) => Math.round(n * 10) / 10;

const footer = () => `<footer>${escapeHtml(STUDENT.name)} · ${escapeHtml(STUDENT.id)}</footer>`;

export const layout = (title, content) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <main>${content}</main>
  ${footer()}
</body>
</html>`;

export async function formPage(input = {}, errors = {}) {
  const template = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  return template.replace(/\{\{(\w+)(?::(\w+))?\}\}/g, (_, key, option) => {
    if (key === 'footer') return footer();
    if (option) return input[key] === option ? 'selected' : '';
    if (key.endsWith('Error')) return escapeHtml(errors[key.slice(0, -5)]);
    return escapeHtml(input[key]);
  });
}

function historyTable(records) {
  const rows = records.map((r) => `<tr>
    <td>${escapeHtml(r.input.species)}</td>
    <td>${escapeHtml(r.input.age)}</td>
    <td>${escapeHtml(round(r.result.humanAge))}</td>
    <td>${escapeHtml(r.result.lifeStage)}</td>
    <td>${escapeHtml(round(r.result.dailyFoodG))} g</td>
  </tr>`).join('');
  return `<div class="scroll"><table>
    <tr><th>Species</th><th>Age</th><th>Human age</th><th>Stage</th><th>Food</th></tr>${rows}
  </table></div>`;
}

export function resultPage({ species, age, weight, size }, result, last) {
  return layout('Result', `
    <h1>Result</h1>
    <p>${species}${size ? `, ${size}` : ''} · ${age} years · ${weight} kg</p>
    <p class="badge ${result.lifeStage}">${result.lifeStage}</p>
    <p>Human age: <strong>${round(result.humanAge)}</strong></p>
    <p>Dry food per day: <strong>${round(result.dailyFoodG)} g</strong></p>
    <p><a href="/">Calculate again</a> · <a href="#history">Last 10 calculations</a></p>
    <h2 id="history">Last 10 calculations</h2>
    ${historyTable(last)}`);
}

export const aboutPage = () => layout('About', `
  <h1>About</h1>
  <p>Name: ${escapeHtml(STUDENT.name)}</p>
  <p>Student ID: ${escapeHtml(STUDENT.id)}</p>
  <p>Variant: 9</p>
  <p>Domain: Pet Adoption Center</p>
  <p><a href="/">Back</a></p>`);

export const messagePage = (title, text) =>
  layout(title, `<h1>${title}</h1><p>${text}</p><p><a href="/">Back</a></p>`);
