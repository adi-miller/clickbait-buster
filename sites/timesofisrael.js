(self.CBProviders = self.CBProviders || []).push({
  name: "timesofisrael",
  hosts: ["timesofisrael.com"],
  lang: "en",
  articleSelector: 'a[href*="timesofisrael.com/"]',
  // Articles are a single slug at the root (/some-headline/); sections, writers, tags and the home page are not.
  linkFilter: (a) => {
    const u = new URL(a.href, location.href);
    return u.hostname.endsWith("timesofisrael.com") && /^\/[a-z0-9][a-z0-9-]{12,}\/$/.test(u.pathname) && !u.pathname.startsWith("/liveblog");
  },
  isArticlePage: (loc) => /^\/[a-z0-9][a-z0-9-]{12,}\/$/.test(loc.pathname) && !loc.pathname.startsWith("/liveblog"),
  titleSelector: "h1, h2, h3, .headline, .title"
});
