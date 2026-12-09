// Languages: pages are built under app/[lang] (hi, en). Hindi is the main language and has no prefix:
// "/news" is served by app/[lang]=hi. English keeps its prefix: "/en/news".
export default {
  // Few build workers, so the build does not open more WordPress database connections than the hosting plan allows.
  experimental: { cpus: 2 },
  poweredByHeader: false,
  async redirects() {
    return [
      // One address for search engines: send www to the bare domain.
      { source: '/:path*', has: [{ type: 'host', value: 'www.aiface.in' }], destination: 'https://aiface.in/:path*', permanent: true },
      // Hindi has no prefix, so /hi/... would be a duplicate address.
      { source: '/hi', destination: '/', permanent: true },
      { source: '/hi/:path*', destination: '/:path*', permanent: true },
    ];
  },
  async rewrites() {
    return {
      // After real files and fixed routes (sitemap, robots, api, icons), before dynamic routes.
      afterFiles: [
        { source: '/', destination: '/hi' },
        { source: '/:path((?!en(?:/|$)|hi(?:/|$)|api/|_next/|cms(?:/|$)|og/).*)', destination: '/hi/:path' },
      ],
    };
  },
};
