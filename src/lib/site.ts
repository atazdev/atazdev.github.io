export interface NavLeaf {
  label: string;
  href: string;
}

export interface NavGroup {
  label: string;
  items: NavLeaf[];
}

export type NavItem = NavLeaf | NavGroup;

export const SITE = {
  url: 'https://atakuzi.com',
  urlPretty: 'www.atakuzi.com',
  title: 'Ataz Labs',
  subtitle: 'Technical notes on secure systems and software delivery',
  description:
    'Field-informed writing on cybersecurity, DevSecOps, architecture, automation, and the engineering practices that make complex systems more trustworthy.',
  author: 'Ataz Labs',
  repository: 'atazdev/atazdev.github.io',
  defaultShareImg: '/assets/img/social-card.png',
  rssDescription: 'The latest technical notes from Ataz Labs',
  keywords: 'cybersecurity, DevSecOps, GitOps, AI governance, cloud architecture, system design',
  email: 'atazdevops@gmail.com',
  github: 'atazdev',
  postsPerPage: 5,
  navLinks: [
    { label: 'Journal', href: '/' },
    {
      label: 'Explore',
      items: [
        { label: 'Topics', href: '/tags/' },
        { label: 'Series', href: '/series/' },
        { label: 'Categories', href: '/categories/' },
        { label: 'Recommended', href: '/recommended/' },
      ],
    },
    {
      label: 'Focus',
      items: [
        { label: 'AI Governance', href: '/ai-governance/' },
        { label: 'DevSecOps', href: '/devsecops/' },
        { label: 'GitOps', href: '/gitops/' },
        { label: 'Architecture', href: '/architecture/' },
      ],
    },
    {
      label: 'Work',
      items: [
        { label: 'Projects', href: '/projects/' },
        { label: 'Resources', href: '/resources/' },
        { label: 'Uses', href: '/uses/' },
        { label: 'Style Guide', href: '/style-guide/' },
        { label: 'Changelog', href: '/site-changelog/' },
      ],
    },
    { label: 'Now', href: '/now/' },
    { label: 'About', href: '/aboutme/' },
  ] as NavItem[],
  footerLinks: [
    { label: 'Recommended', href: '/recommended/' },
    { label: 'AI Governance', href: '/ai-governance/' },
    { label: 'DevSecOps', href: '/devsecops/' },
    { label: 'Resources', href: '/resources/' },
    { label: 'Changelog', href: '/site-changelog/' },
  ],
} as const;
