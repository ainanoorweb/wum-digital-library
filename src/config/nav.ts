/** The sitemap. Labels are `nav.<key>` and descriptions `meta.<key>` in the locale files. */
export const menu = [
  {
    key: 'discover',
    items: [
      ['search', '/search'],
      ['explore', '/explore'],
      ['eresources', '/e-resources'],
      ['guides', '/research-guides'],
      ['herResearch', '/her-research'],
      ['heritage', '/heritage'],
    ],
  },
  {
    key: 'use',
    items: [
      ['visit', '/visit'],
      ['services', '/services'],
      ['remote', '/remote-access'],
      ['events', '/events'],
      ['news', '/news'],
      ['gift', '/gift-a-book'],
    ],
  },
  {
    key: 'about',
    items: [
      ['about', '/about'],
      ['staff', '/staff'],
      ['faq', '/faq'],
      ['contact', '/contact'],
      ['accessibility', '/accessibility'],
      ['privacy', '/privacy'],
    ],
  },
] as const;
export const myMenu = [
  ['my', '/my'],
  ['bookings', '/my/bookings'],
  ['thesis', '/my/thesis'],
  ['circles', '/my/circles'],
  ['papers', '/my/papers'],
  ['reserves', '/my/reserves'],
  ['requests', '/my/requests'],
] as const;
export const allRoutes: [string, string][] = [
  ['home', '/'],
  ...menu.flatMap((g) => g.items.map(([k, p]) => [k, p] as [string, string])),
  ['login', '/login'],
  ...myMenu.map(([k, p]) => [k, p] as [string, string]),
  ['admin', '/admin'],
];
