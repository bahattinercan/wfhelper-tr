import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

// Static checks for the GitHub Pages landing site (site/). Pages are plain HTML,
// so the checks use regexes instead of an HTML parser to avoid a new dependency.

const SITE = resolve(__dirname, "../../../site");
const BASE = "https://bahattinercan.github.io/wfhelper-tr";

const PAGES = [
  "index.html",
  "rehber/turkce-tarama.html",
  "rehber/envanter-ve-fiyatlar.html",
  "rehber/guvenlik-ve-gizlilik.html",
];

function read(rel: string): string {
  return readFileSync(join(SITE, rel), "utf8");
}

function decode(text: string): string {
  return text
    .replace(/&gt;/g, ">")
    .replace(/&lt;/g, "<")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function visibleText(html: string): string {
  return decode(html.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function allMatches(html: string, pattern: RegExp): string[] {
  return [...html.matchAll(pattern)].map((match) => match[1] ?? "");
}

function jsonLdBlocks(html: string): unknown[] {
  return allMatches(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g).map(
    (raw) => JSON.parse(raw) as unknown,
  );
}

function metaContent(html: string, name: string): string | undefined {
  const tag = html.match(new RegExp(`<meta\\s+name="${name}"[\\s\\S]*?/>`))?.[0];
  return tag?.match(/content="([^"]*)"/)?.[1];
}

function canonical(html: string): string | undefined {
  return html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
}

function localPath(href: string): string {
  return href.replace(BASE, "").replace(/^\//, "").replace(/#.*$/, "") || "index.html";
}

describe("site pages: head metadata", () => {
  it.each(PAGES)("%s has title, description and canonical", (page) => {
    const html = read(page);
    expect(html).toMatch(/<title>[^<]{20,}<\/title>/);
    expect(metaContent(html, "description")?.length ?? 0).toBeGreaterThan(70);
    expect(canonical(html)).toBe(`${BASE}/${page}`.replace("/index.html", "/"));
  });

  it("titles and descriptions are unique across pages", () => {
    const titles = PAGES.map((page) => read(page).match(/<title>([^<]*)<\/title>/)?.[1]);
    const descriptions = PAGES.map((page) => metaContent(read(page), "description"));
    expect(new Set(titles).size).toBe(PAGES.length);
    expect(new Set(descriptions).size).toBe(PAGES.length);
  });

  it("og:image declares its size and alt text", () => {
    const html = read("index.html");
    expect(html).toContain(
      'property="og:image" content="https://bahattinercan.github.io/wfhelper-tr/assets/og.png"',
    );
    expect(html).toContain('property="og:image:width" content="1200"');
    expect(html).toContain('property="og:image:height" content="630"');
    expect(existsSync(join(SITE, "assets/og.png"))).toBe(true);
  });
});

describe("site pages: structured data", () => {
  it.each(PAGES)("%s has parseable JSON-LD", (page) => {
    const blocks = jsonLdBlocks(read(page));
    expect(blocks.length).toBeGreaterThan(0);
  });

  it("index.html declares WebSite, SoftwareApplication and FAQPage", () => {
    const types = jsonLdBlocks(read("index.html")).map(
      (block) => (block as { "@type": string })["@type"],
    );
    expect(types).toEqual(expect.arrayContaining(["WebSite", "SoftwareApplication", "FAQPage"]));
  });

  it("SoftwareApplication is free and carries no invented ratings", () => {
    const app = jsonLdBlocks(read("index.html")).find(
      (block) => (block as { "@type": string })["@type"] === "SoftwareApplication",
    ) as Record<string, unknown>;
    expect(app).toBeDefined();
    expect(JSON.stringify(app)).not.toContain("aggregateRating");
    expect((app.offers as { price: string }).price).toBe("0");
    expect(app.license).toContain("MIT");
  });

  it("FAQ JSON-LD matches the visible FAQ word for word", () => {
    const html = read("index.html");
    const faq = jsonLdBlocks(html).find(
      (block) => (block as { "@type": string })["@type"] === "FAQPage",
    ) as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
    const pairs: [string, string][] = [
      ...html.matchAll(
        /<details name="sss">\s*<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>/g,
      ),
    ].map((match): [string, string] => [match[1], match[2]]);
    expect(faq.mainEntity.length).toBe(pairs.length);
    faq.mainEntity.forEach((entry, index) => {
      expect(entry.name).toBe(visibleText(pairs[index][0]));
      expect(entry.acceptedAnswer.text).toBe(visibleText(pairs[index][1]));
    });
  });

  it.each(PAGES.slice(1))("%s has Article and BreadcrumbList", (page) => {
    const types = jsonLdBlocks(read(page)).map((block) => (block as { "@type": string })["@type"]);
    expect(types).toEqual(expect.arrayContaining(["Article", "BreadcrumbList"]));
  });
});

describe("site links, sitemap and llms.txt", () => {
  it.each(PAGES)("%s has no broken local links", (page) => {
    const html = read(page);
    const hrefs = allMatches(html, /href="([^"]+)"/g).filter(
      (href) => !href.startsWith("http") && !href.startsWith("#") && !href.startsWith("mailto:"),
    );
    const broken = hrefs
      .map((href) => join(SITE, page, "..", localPath(href)))
      .filter((target) => !existsSync(target));
    expect(broken).toEqual([]);
  });

  it("sitemap lists every page with a matching canonical", () => {
    const sitemap = read("sitemap.xml");
    const locs = allMatches(sitemap, /<loc>([^<]+)<\/loc>/g);
    expect(locs.sort()).toEqual(
      PAGES.map((page) => `${BASE}/${page}`.replace("/index.html", "/")).sort(),
    );
  });

  it("llms.txt exists and links every page", () => {
    const llms = read("llms.txt");
    expect(llms.startsWith("# WFHelper-TR")).toBe(true);
    for (const page of PAGES) {
      const url = `${BASE}/${page}`.replace("/index.html", "/");
      expect(llms).toContain(url);
    }
  });

  it("only known pages exist under rehber/", () => {
    const files = readdirSync(join(SITE, "rehber")).sort();
    expect(files).toEqual(
      PAGES.slice(1)
        .map((page) => page.replace("rehber/", ""))
        .sort(),
    );
  });
});
