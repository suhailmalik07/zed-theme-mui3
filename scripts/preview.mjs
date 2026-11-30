// Renders preview.html: an icon grid and a code sample per theme, for a quick visual check.
import { readFileSync, writeFileSync } from "node:fs";
const themes = JSON.parse(readFileSync("themes/material-3.json", "utf8")).themes.filter((t) => !t.name.endsWith("High Contrast"));
const icons = JSON.parse(readFileSync("icon_themes/material-3-icons.json", "utf8")).themes;
const code = [
  [["keyword", "pub fn "], ["function", "render"], ["punctuation.bracket", "("], ["variable.parameter", "ctx"], ["punctuation", ": &"], ["type", "Context"], ["punctuation.bracket", ") -> "], ["type", "Result"], ["punctuation.bracket", "<()> {"]],
  [["comment", "    // M3 surfaces, tinted by the seed"]],
  [["keyword", "    let "], ["variable", "tone"], ["operator", " = "], ["number", "80"], ["punctuation", ";"]],
  [["keyword", "    let "], ["variable", "name"], ["operator", " = "], ["string", "\"Material You\\n\""], ["punctuation", ";"]],
  [["variable", "    ctx"], ["punctuation", "."], ["function", "paint"], ["punctuation.bracket", "("], ["constant", "TRUE"], ["punctuation", ", "], ["variable.builtin", "self"], ["punctuation", "."], ["property", "color"], ["punctuation.bracket", ")?;"]],
  [["punctuation.bracket", "}"]],
];
const sec = themes.map((t, i) => {
  const s = t.style;
  const ic = icons.find((x) => x.name === t.name.replace(/ (Dark|Light)$/, " Icons $1"));
  const col = (k) => s.syntax[k]?.color ?? s.text;
  const lines = code.map((l, n) => `<div style="${n === 2 ? `background:${s["editor.active_line.background"]}` : ""}"><span style="color:${n === 2 ? s["editor.active_line_number"] : s["editor.line_number"]};display:inline-block;width:28px">${n + 1}</span>${l.map(([k, v]) => `<span style="color:${col(k)};${s.syntax[k]?.font_style === "italic" ? "font-style:italic" : ""}">${v.replace(/</g, "&lt;")}</span>`).join("")}</div>`).join("");
  const files = ["rust", "typescript", "javascript", "python", "json", "markdown", "toml", "css", "html", "go", "java", "docker", "lock", "image", "terminal", "vcs", "settings", "default"];
  const tree = `<div style="display:flex;align-items:center;gap:4px;padding:2px 6px"><img src="${ic.chevron_icons.expanded}" width=16><img src="${ic.directory_icons.expanded}" width=16>src</div>` + files.map((f) => `<div style="display:flex;align-items:center;gap:6px;padding:2px 6px 2px 28px;${f === "typescript" ? `background:${s["element.selected"]};border-radius:999px` : ""}"><img src="${ic.file_icons[f].path}" width=16>${f}</div>`).join("") + `<div style="display:flex;align-items:center;gap:4px;padding:2px 6px"><img src="${ic.chevron_icons.collapsed}" width=16><img src="${ic.directory_icons.collapsed}" width=16>tests</div>`;
  return `<section style="background:${s.background};color:${s.text};border:1px solid ${s.border};border-radius:16px;overflow:hidden;font:13px system-ui">
  <div style="padding:8px 12px;background:${s["title_bar.background"]};font-weight:600">${t.name} <span style="color:${s["text.muted"]};font-weight:400">· ${ic.name}</span></div>
  <div style="display:grid;grid-template-columns:200px 1fr">
   <div style="background:${s["panel.background"]};padding:6px;border-right:1px solid ${s.border}">${tree}</div>
   <div><div style="display:flex;background:${s["tab_bar.background"]}"><div style="padding:6px 14px;background:${s["tab.active_background"]};display:flex;gap:6px;align-items:center"><img src="${ic.file_icons.rust.path}" width=14>main.rs</div><div style="padding:6px 14px;color:${s["text.muted"]}">lib.ts</div></div>
   <pre style="margin:0;padding:10px;background:${s["editor.background"]};font:13px ui-monospace,Menlo">${lines}</pre>
   <div style="padding:4px 10px;display:flex;gap:8px;background:${s["status_bar.background"]};color:${s["text.muted"]}"><span style="background:${s["vim.normal.background"]};color:${s["vim.normal.foreground"]};padding:0 8px;border-radius:999px">NORMAL</span><span style="color:${s.error}">● 1</span><span style="color:${s.warning}">▲ 2</span><span style="color:${s["text.accent"]}">main</span></div></div>
  </div></section>`;
}).join("");
writeFileSync("preview.html", `<!doctype html><meta charset=utf-8><title>Material 3 for Zed preview</title><body style="margin:0;padding:20px;background:#888;display:grid;grid-template-columns:1fr 1fr;gap:20px">${sec}</body>`);
console.log("Wrote preview.html");
