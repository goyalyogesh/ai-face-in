import { SITE } from '@/lib/site';

export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/cms/'] }],
    sitemap: [`${SITE}/sitemap.xml`, `${SITE}/news-sitemap.xml`],
  };
}
