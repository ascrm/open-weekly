import { SITE_CONFIG } from '@/config/site';
import { getAllIssues, getProjectsForIssue } from '@/lib/storage';

export const dynamic = 'force-static';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function GET(): Response {
  const baseUrl = SITE_CONFIG.siteUrl;
  const issues = getAllIssues().slice(0, 20);

  const itemsXml = issues
    .map((issue) => {
      const link = `${baseUrl}/issues/${encodeURIComponent(issue.issueKey)}`;
      const projects = getProjectsForIssue(issue.issueKey).slice(0, 10);
      const summaryLines = projects.map((project, idx) => {
        const desc = project.snapshot.summarySnapshotZh || project.snapshot.summarySnapshot || project.descriptionZh || project.description;
        const stars = project.snapshot.starsText ? ` (${project.snapshot.starsText}★)` : '';
        return `${idx + 1}. ${project.repoFullName}${stars}: ${desc}`;
      });
      const description =
        `本期共收录 ${issue.projectCount} 个热门开源项目。` +
        (summaryLines.length > 0 ? ` 精选：${summaryLines.join(' | ')}` : '');
      const pubDate = new Date(
        issue.importedAt || `${issue.publishedDate}T00:00:00Z`
      ).toUTCString();

      return [
        '    <item>',
        `      <title>${escapeXml(`${issue.title} (${issue.publishedDate})`)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${pubDate}</pubDate>`,
        `      <description>${escapeXml(description)}</description>`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  const lastBuildDate = new Date().toUTCString();
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>OpenWeekly · GitHub 精选开源项目发现</title>',
    `    <link>${escapeXml(baseUrl)}</link>`,
    '    <description>每周追踪与整理值得关注的 GitHub 热门开源项目</description>',
    '    <language>zh-CN</language>',
    `    <lastBuildDate>${lastBuildDate}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(`${baseUrl}/feed.xml`)}" rel="self" type="application/rss+xml" />`,
    itemsXml,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
}
