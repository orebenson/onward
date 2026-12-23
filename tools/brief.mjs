// Prints only what one ticket needs, so nobody loads the large docs whole.
// node tools/brief.mjs REG-12b                                    the row, its requirements and every section it links to
// node tools/brief.mjs docs/game-design.md                        a file's headings with their sizes
// node tools/brief.mjs docs/game-design.md#unlimited-endgame ...  just those sections
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url)), LIMIT = 9000;
const slug = s => s.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").trim().replace(/\s/g, "-");
const headings = file => {
  const lines = readFileSync(join(root, file), "utf8").split("\n"), found = [];
  let code = false;
  lines.forEach((l, i) => {
    if (l.startsWith("```")) code = !code;
    const m = !code && l.match(/^(#+) (.*)/);
    if (m) found.push({ level: m[1].length, title: m[2], id: slug(m[2]), start: i });
  });
  for (const [i, h] of found.entries()) {
    const end = found.slice(i + 1).find(n => n.level <= h.level)?.start ?? lines.length;
    h.text = lines.slice(h.start, end).join("\n").trim();
  }
  return found;
};
const outline = hs => hs.map(h => `${"  ".repeat(h.level - 1)}- #${h.id} (${h.text.length} characters)`).join("\n");
const section = ref => {
  const [file, id] = ref.split("#");
  if (!existsSync(join(root, file))) throw Error(`No file ${file}`);
  const all = headings(file);
  if (!id) return `${file}\n${outline(all)}`;
  const h = all.find(x => x.id === id);
  if (!h) throw Error(`No heading #${id} in ${file}. Headings:\n${outline(all)}`);
  if (h.text.length <= LIMIT) return `--- ${ref}\n${h.text}`;
  // Too long to print whole: give the start and name the parts, so the reader picks one.
  const inside = all.filter(x => x.start > h.start && h.text.includes(x.text));
  return `--- ${ref} (first ${LIMIT} of ${h.text.length} characters)\n${h.text.slice(0, LIMIT)}\n[cut] ${inside.length ? "Parts:\n" + outline(inside) : "Search the file for the rest."}`;
};

const args = process.argv.slice(2);
if (!args.length) throw Error("Give a ticket ID, a file or file#heading");
for (const arg of args) {
  if (/[./]/.test(arg)) { console.log(section(arg)); continue; }
  const rows = ["docs/tickets.md", "docs/archive/done-tickets.md"].flatMap(from =>
    readFileSync(join(root, from), "utf8").split("\n").filter(l => /^\| [A-Z]+-?\d+[a-z]? \|/.test(l)).map(line => ({ line, from })));
  const find = id => rows.find(r => r.line.split("|")[1].trim().toLowerCase() === id.toLowerCase());
  const { line: row, from } = find(arg) ?? {};
  if (!row) throw Error(`No ticket ${arg}`);
  const [, id, pri, state, needs, model, ...rest] = row.split("|").map(c => c.trim()), text = rest.join("|").replace(/\|$/, "").trim();
  console.log(`${id} · ${pri} · ${state} · model ${model}\n${text}\n\nRequires`);
  for (const n of needs === "None" ? [] : needs.split(",").map(s => s.trim())) console.log(`- ${n}: ${find(n)?.line.split("|")[3].trim() ?? "missing"}`);
  if (needs === "None") console.log("- None");
  for (const [, href] of text.matchAll(/\]\(([^)]+)\)/g)) {
    if (/^https?:/.test(href)) continue;
    const [file, anchor] = href.split("#"), path = file ? relative(root, join(root, dirname(from), file)) : from;
    console.log("\n" + section(anchor ? `${path}#${anchor}` : path));
  }
}
