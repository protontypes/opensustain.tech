import type { Contributor } from "@/lib/data/contributors";

import styles from "./about.module.css";

/**
 * Contributors as an index of logins set in columns, most contributions
 * first. The counts themselves are not shown.
 */
export function ContributorsGrid({ contributors }: { contributors: Contributor[] }) {
  const ordered = [...contributors].sort((a, b) => b.contributions - a.contributions);
  return (
    <ol className={styles.contributorsIndex}>
      {ordered.map((contributor) => (
        <li key={contributor.id}>
          <a
            href={contributor.html_url}
            target="_blank"
            rel="noreferrer"
            title={contributor.login}
            translate="no"
          >
            {contributor.login}
          </a>
        </li>
      ))}
    </ol>
  );
}
