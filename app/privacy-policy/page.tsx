import { readFile } from "node:fs/promises";
import path from "node:path";

import type { Metadata } from "next";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkHtml from "remark-html";

import styles from "./privacy-policy.module.css";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Open Sustainable Technology handles information about visitors to this site.",
};

/**
 * The policy is content/privacy-policy.md, an unedited copy of
 * docs/privacy-policy.md in the open-sustainable-technology repository, which
 * the old site served at this same address. To change the policy, change the
 * text there and copy the file over; this page only renders it.
 */
async function loadPolicy(): Promise<{ title: string; html: string }> {
  const source = await readFile(path.join(process.cwd(), "content", "privacy-policy.md"), "utf-8");
  // The file opens with its own title, which becomes the page's h1.
  const heading = /^#\s+(.+?)\s*$/m.exec(source);
  const body = heading ? source.replace(heading[0], "") : source;
  const rendered = await remark().use(remarkGfm).use(remarkHtml).process(body);
  return { title: heading?.[1] ?? "Privacy policy", html: String(rendered) };
}

export default async function PrivacyPolicyPage() {
  const policy = await loadPolicy();

  return (
    <main className="page-shell">
      <article className={styles.article}>
        <h1 className={styles.title}>{policy.title}</h1>
        <div
          className="prose"
          // Rendered at build time from this repo's own content/privacy-policy.md,
          // not user input.
          dangerouslySetInnerHTML={{ __html: policy.html }}
        />
      </article>
    </main>
  );
}
