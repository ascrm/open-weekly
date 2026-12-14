import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/config/site';
import { getAllIssues } from '@/lib/storage';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_CONFIG.siteUrl;
  const issues = getAllIssues();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/issues`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/submit`,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
  ];

  const issueRoutes: MetadataRoute.Sitemap = issues.map((issue) => ({
    url: `${baseUrl}/issues/${encodeURIComponent(issue.issueKey)}`,
    lastModified: new Date(issue.importedAt || issue.publishedDate),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...staticRoutes, ...issueRoutes];
}
