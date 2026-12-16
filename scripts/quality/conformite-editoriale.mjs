import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import { DEPENDANCE_ARTICLES } from "../../src/dependanceArticles.ts";

for (const article of DEPENDANCE_ARTICLES) {
  const n = article.id.slice(-2);
  const ref = (await readFile(new URL("../../docs/article-" + n + "-valeurs-it-valide.md", import.meta.url), "utf8")).trim();
  const [title, chap, ...parts] = ref.split("\n\n");
  assert.equal(article.title, title.replace(/^# /, ""));
  assert.equal(article.excerpt, chap.replace(/^\*\*|\*\*$/g, ""));
  const render = content => renderToStaticMarkup(createElement(ReactMarkdown, {}, content));
  assert.equal(render(article.content), render(parts.join("\n\n")));
  console.log("Article " + n + " conforme au fichier de référence, Markdown rendu identique.");
}
