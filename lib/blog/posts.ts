import { readFile } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import matter from "gray-matter";
import { imageSize } from "next/dist/compiled/image-size";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkHtml from "remark-html";

import { BASE_PATH } from "../base-path";

/**
 * The OpenSustain.tech blog, migrated from the old mkdocs site's
 * docs/blog/*.md. Source markdown (frontmatter + body) lives in
 * content/blog/<slug>.md; referenced images were copied to
 * public/images/blog/<slug>/.
 */

export type BlogAuthorIcon = "linkedin" | "twitter" | "mastodon" | "github";

export type BlogAuthor = {
  name: string;
  url?: string;
  icon?: BlogAuthorIcon;
};

export type BlogPostMeta = {
  slug: string;
  title: string;
  /** ISO date, e.g. "2024-06-14". */
  date: string;
  authors: BlogAuthor[];
  excerpt: string;
  /** Absolute path under /images/blog/... or an external https URL. */
  image?: string;
  /** The image's intrinsic size, read at build time, so it reserves its box. */
  imageWidth?: number;
  imageHeight?: number;
};

export type BlogPost = BlogPostMeta & {
  /** Body markdown, already rendered to HTML (raw embedded HTML preserved). */
  html: string;
};

const POSTS_DIR = path.join(process.cwd(), "content", "blog");
const PUBLIC_DIR = path.join(process.cwd(), "public");

/**
 * Images the posts load from other sites, measured once (22 Nov 2026) so they
 * can reserve their box like the local ones. A new remote image without an
 * entry here simply renders without dimensions.
 */
const REMOTE_IMAGE_SIZES: Record<string, { width: number; height: number }> = {
  "https://asiaapi.morningstar.com/ods_images/2009esg_en1.png": { width: 1193, height: 737 },
  "https://opensource.com/sites/default/files/2022-05/cloud-carbon-footprint.jpeg": {
    width: 1905,
    height: 1009,
  },
  "https://i.imgur.com/Xc7VjAt.png": { width: 512, height: 260 },
  "https://i.imgur.com/EixwrZC.png": { width: 1500, height: 500 },
  "https://i.imgur.com/iBmY1r7.png": { width: 2000, height: 1126 },
};

/** Intrinsic size of an image: local under public/, or a measured remote one. */
function dimensionsOf(src: string): { width: number; height: number } | null {
  if (REMOTE_IMAGE_SIZES[src]) return REMOTE_IMAGE_SIZES[src];
  if (!src.startsWith("/")) return null;
  const file = path.join(PUBLIC_DIR, src);
  if (!existsSync(file)) return null;
  try {
    const { width, height } = imageSize(readFileSync(file));
    return width && height ? { width, height } : null;
  } catch {
    return null;
  }
}

/**
 * Finishes the post HTML for the page: every image gets its width and height
 * (so it reserves its box before it loads) and loads lazily; every embed
 * loads lazily and has a title, its accessible name. Runs on root-relative
 * paths, before the base path is added.
 */
function finishMedia(html: string): string {
  // A post whose sections start at h3 would jump from the page's h1 to h3.
  // Raise every heading one level, and keep the raised h2 looking like the
  // h3 it was (.prose-subhead), so the outline is whole and nothing moves.
  const shift = !/<h2[\s>]/.test(html) && /<h3[\s>]/.test(html);
  const outlined = shift
    ? html
        .replace(/<(\/?)h([3-6])(\s|>)/g, (tag, close: string, level: string, rest: string) =>
          `<${close}h${Number(level) - 1}${!close && level === "3" ? ' class="prose-subhead"' : ""}${rest}`,
        )
    : html;
  return outlined
    // Empty links left by embed snippets (Flourish's credit) are invisible but
    // still took a Tab stop; take them out of the tab order and the tree.
    .replace(/<a\b([^>]*)>\s*<\/a>/g, '<a$1 tabindex="-1" aria-hidden="true"></a>')
    .replace(/<img\b([^>]*?)\s*\/?>/g, (tag, attrs: string) => {
      let next = attrs;
      const src = /\ssrc=["']([^"']+)["']/.exec(attrs)?.[1];
      if (src && !/\swidth=/.test(attrs)) {
        const size = dimensionsOf(src);
        if (size) next += ` width="${size.width}" height="${size.height}"`;
      }
      if (!/\sloading=/.test(attrs)) next += ' loading="lazy"';
      if (!/\sdecoding=/.test(attrs)) next += ' decoding="async"';
      return `<img${next}>`;
    })
    .replace(/<iframe\b([^>]*)>/g, (tag, attrs: string) => {
      let next = attrs;
      if (!/\stitle=/.test(attrs)) {
        const src = /\ssrc=["']([^"']+)["']/.exec(attrs)?.[1] ?? "";
        let host = "another site";
        try {
          host = new URL(src).hostname.replace(/^www\./, "");
        } catch {}
        next += ` title="Embedded chart from ${host}"`;
      }
      if (!/\sloading=/.test(attrs)) next += ' loading="lazy"';
      return `<iframe${next}>`;
    });
}

/**
 * Post order, newest first — mirrors the manual ordering of the old
 * mkdocs.yml Blog nav. This is NOT the same as sorting by date: e.g. in
 * 2022 the nav lists "You can preserve..." (May 23) before "Impact and
 * potential..." (Jan 17), which is itself listed before "Openness as a key
 * indicator..." (Jan 29) — a date sort would put the two January posts in
 * the opposite order. Keeping an explicit list reproduces the old site's
 * URLs *and* its reading order exactly.
 */
const POST_ORDER = [
  "introducing_openSustain_analytics",
  "climatetriage-relaunch",
  "openclimatefund",
  "closing-the-gap",
  "sustain-open-source",
  "launch_climate_triage",
  "the_open_source_sustainability_ecosystem",
  "you_can_preserve_the_earth_s_livability_with_open_source",
  "impact_and_potential_of_open_source_on_climate_technology",
  "openness_as_a_key_indicator_for_sustainable_investment",
  "open_principles_for_a_sustainable_technology_transition",
  "gathering_open_sustainable_technology",
] as const;

export type BlogSlug = (typeof POST_ORDER)[number];

export function blogSlugs(): BlogSlug[] {
  return [...POST_ORDER];
}

async function renderMarkdown(content: string): Promise<string> {
  const processed = await remark()
    .use(remarkGfm)
    // sanitize: false lets embedded raw HTML (the mkdocs <figure> blocks and
    // Flourish/ourworldindata <iframe> embeds converted into these posts)
    // pass through instead of being stripped.
    .use(remarkHtml, { sanitize: false })
    .process(content);
  // Posts reference their images root-relatively (/images/blog/...), which
  // misses a base path when the site is served from a subpath.
  return finishMedia(processed.toString())
    .replace(/(\s(?:src|href)=")\/(?!\/)/g, `$1${BASE_PATH}/`);
}

async function readPost(slug: string): Promise<BlogPost> {
  const raw = await readFile(path.join(POSTS_DIR, `${slug}.md`), "utf-8");
  const { data, content } = matter(raw);
  const html = await renderMarkdown(content);

  return {
    slug,
    title: data.title as string,
    date: data.date as string,
    authors: (data.authors as BlogAuthor[] | undefined) ?? [],
    excerpt: (data.excerpt as string | undefined) ?? "",
    image: data.image as string | undefined,
    imageWidth: data.image ? dimensionsOf(data.image as string)?.width : undefined,
    imageHeight: data.image ? dimensionsOf(data.image as string)?.height : undefined,
    html,
  };
}

/** Every post, newest first (POST_ORDER order). */
export async function loadAllPosts(): Promise<BlogPost[]> {
  return Promise.all(POST_ORDER.map((slug) => readPost(slug)));
}

/** One post by slug, or undefined for anything outside POST_ORDER. */
export async function loadPost(slug: string): Promise<BlogPost | undefined> {
  if (!(POST_ORDER as readonly string[]).includes(slug)) return undefined;
  return readPost(slug);
}

/** The year a post's ISO date falls in, read as UTC so it never shifts with the server's local timezone. */
export function postYear(post: BlogPostMeta): number {
  return new Date(post.date).getUTCFullYear();
}

/** Posts grouped by year, years descending; posts keep POST_ORDER within a year. */
export function groupByYear<T extends BlogPostMeta>(posts: T[]): Array<[number, T[]]> {
  const byYear = new Map<number, T[]>();
  for (const post of posts) {
    const year = postYear(post);
    const group = byYear.get(year);
    if (group) {
      group.push(post);
    } else {
      byYear.set(year, [post]);
    }
  }
  return [...byYear.entries()].sort(([a], [b]) => b - a);
}
