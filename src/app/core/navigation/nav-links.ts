export interface NavLink {
  readonly path: string;
  readonly labelKey: string;
  readonly exact: boolean;
}

/** One list for the header and the footer, so both always show the same pages. */
export const NAV_LINKS: readonly NavLink[] = [
  { path: '/', labelKey: 'NAV.HOME', exact: true },
  { path: '/about', labelKey: 'NAV.ABOUT', exact: false },
  { path: '/services', labelKey: 'NAV.SERVICES', exact: false },
  { path: '/projects', labelKey: 'NAV.PROJECTS', exact: false },
  { path: '/team', labelKey: 'NAV.TEAM', exact: false },
  { path: '/blog', labelKey: 'NAV.BLOG', exact: false },
  { path: '/faq', labelKey: 'NAV.FAQ', exact: false },
  { path: '/contact', labelKey: 'NAV.CONTACT', exact: false },
];
