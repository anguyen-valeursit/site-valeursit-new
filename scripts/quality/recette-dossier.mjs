import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";

const site = process.env.TEST_SITE || "http://127.0.0.1:4173";
const output = process.env.RECETTE_DIR || "recette-dossier";
const dossier = "/dossiers/maitrise-dependances-technologiques";
const articles = Array.from({ length: 6 }, (_, i) => "/actualites/maitrise-dependances-0" + (i + 1));
const results = [];
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  for (const width of [1440, 768, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
    await context.route("**/*", route => new URL(route.request().url()).origin === site ? route.continue() : route.abort());
    const page = await context.newPage();
    const visit = async path => {
      await page.goto(site + path, { waitUntil: "domcontentloaded" });
      await page.locator("h1").first().waitFor();
      await page.waitForTimeout(900);
      assert.equal(await page.locator("h1").count(), 1);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "Débordement horizontal : " + path);
      const logo = page.locator('header img[src="/logo-valeurs-it.png"]').first();
      await logo.waitFor();
      assert.equal(await logo.evaluate(img => img.complete && img.naturalWidth > 0), true);
    };
    const shot = async name => {
      await page.evaluate(async () => {
        await Promise.all([...document.images].map(async img => {
          img.loading = "eager";
          try { await img.decode(); } catch { /* ressource externe bloquée */ }
        }));
      });
      await page.screenshot({ path: output + "/" + name + "-" + width + ".png", fullPage: true });
    };
    await visit("/");
    await page.locator("header").first().screenshot({ path: output + "/bandeau-" + width + ".png" });
    await page.locator("#actualites").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    await page.locator("#actualites").screenshot({ path: output + "/accueil-actualites-" + width + ".png" });
    assert.equal(await page.locator('a[href="' + dossier + '"]').count(), 1);
    await page.locator('a[href="' + dossier + '"]').click();
    await page.locator("h1").filter({ hasText: "Maîtriser ses dépendances technologiques" }).waitFor();
    assert.deepEqual(await page.locator('a[href^="/actualites/maitrise-dependances-"]').evaluateAll(els => els.map(el => el.getAttribute("href"))), articles);
    await shot("dossier");
    for (let i = 0; i < articles.length; i++) {
      await visit(articles[i]);
      assert.equal(await page.locator('a[href="' + dossier + '"]').count() >= 2, true);
      const nav = page.getByRole("navigation", { name: "Navigation des chroniques" });
      assert.equal(await nav.getByText("Chronique précédente").count(), i ? 1 : 0);
      assert.equal(await nav.getByText("Chronique suivante").count(), i < 5 ? 1 : 0);
      if (i >= 4) {
        const n = "0" + (i + 1);
        const reference = (await readFile(new URL("../../docs/article-" + n + "-valeurs-it-valide.md", import.meta.url), "utf8")).trim().split("\n\n");
        assert.equal(await page.locator("article h1").innerText(), reference[0].replace(/^# /, ""));
        assert.equal(await page.locator("article header p").first().innerText(), reference[1].replace(/^\*\*|\*\*$/g, ""));
        const expected = renderToStaticMarkup(createElement(ReactMarkdown, {}, reference.slice(2).join("\n\n")));
        const checkPage = await context.newPage();
        await checkPage.setContent(expected);
        assert.equal(await page.locator(".markdown-body").innerHTML(), await checkPage.locator("body").innerHTML());
        await checkPage.close();
        const schema = await page.locator('script[type="application/ld+json"]').allTextContents();
        const articleSchema = schema.map(JSON.parse).find(x => x["@type"] === "Article");
        assert.equal(articleSchema.datePublished, i === 4 ? "2026-12-08" : "2026-12-15");
        await shot("article-0" + (i + 1));
        await nav.scrollIntoViewIfNeeded();
        await nav.screenshot({ path: output + "/navigation-0" + (i + 1) + "-" + width + ".png" });
        await page.getByRole("button", { name: "Copier le lien de l'article" }).click();
        assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "https://valeurs-it.com" + articles[i]);
      }
    }
    await visit(dossier);
    await page.getByRole("link", { name: "Découvrir son parcours" }).click();
    await page.locator("h1").first().waitFor();
    assert.equal(new URL(page.url()).pathname, "/cv");
    await visit(dossier);
    await page.getByRole("link", { name: "Échangeons sur vos enjeux" }).click();
    await page.locator("#contact").waitFor();
    if (width < 768) {
      await page.getByRole("button", { name: "Ouvrir le menu" }).click();
      await page.getByRole("button", { name: "Fermer le menu" }).click();
    }
    results.push({ width, status: "OK", firebase: "appels externes bloqués" });
    await context.close();
  }
  await writeFile(output + "/recette.json", JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results));
} finally {
  await browser.close();
}
