// Shared shape of a blog article. Kept in plain .ts so the build-time
// prerender (Node) can read the article data without loading React components.
export interface BlogContent {
  slug: string;
  title: string;
  date: string;
  dateISO: string;
  cat: string;
  excerpt: string;
  image: string;
  readTime: string;
  sections: { heading: string; body: string }[];
  featureLink: { label: string; href: string };
  toolLink: { label: string; href: string };
  relatedSlugs: string[];
}
