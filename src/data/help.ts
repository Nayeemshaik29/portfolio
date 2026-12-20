// Ready-made answers for the helper chat. Facts come from the site's own data files.
import { profile } from './profile';
import { books, javaBundle } from './books';
import { services, careerServices } from './services';
import type { MatchTopic } from '../lib/help-match';

export interface HelpLink { label: string; href: string }
export interface HelpTopic extends MatchTopic {
  q: string;          // button text
  text: string;
  items?: string[];
  links: HelpLink[];
}

export interface ProjectInfo { slug: string; title: string; tagline: string }

const whatsapp = `https://wa.me/${profile.whatsapp}`;
export const contactLinks: HelpLink[] = [
  { label: 'WhatsApp', href: whatsapp },
  { label: 'Email', href: `mailto:${profile.email}` },
];

const skillWords = profile.skills.flatMap((g) => [g.group, ...g.items]);

export const helpTopics = (projects: ProjectInfo[]): HelpTopic[] => [
  {
    id: 'about',
    q: 'Who is Nayeem?',
    text: `${profile.name} is a ${profile.role} in ${profile.location}. ${profile.pitch}`,
    links: [{ label: 'GitHub', href: profile.links.github }, { label: 'LinkedIn', href: profile.links.linkedin }],
    keys: ['introduction', 'intro', 'bio', 'background', 'location', 'live', 'based', 'city', 'developer', 'engineer', 'portfolio'],
    context: ['job', 'work', 'role'],
  },
  {
    id: 'skills',
    q: 'Skills and experience',
    text: 'Main skills:',
    items: [
      ...profile.skills.map((g) => `${g.group}: ${g.items.join(', ')}`),
      ...profile.experience.map((e) => `${e.role}, ${e.company} (${e.period})`),
      `${profile.education.degree}, ${profile.education.school} (${profile.education.period})`,
    ],
    links: [{ label: 'About me', href: '/#about' }, { label: 'LinkedIn', href: profile.links.linkedin }],
    keys: ['skill', 'skillset', 'experience', 'stack', 'tech', 'technology', 'education', 'degree', 'college', 'study', 'studied', 'company', 'certification', 'certificate', 'certified'],
    context: [...skillWords, 'use', 'using', 'work', 'language', 'backend'],
  },
  {
    id: 'projects',
    q: 'Projects',
    text: 'Projects on this site:',
    items: projects.map((p) => `${p.title}: ${p.tagline}`),
    links: [
      ...projects.map((p) => ({ label: p.title, href: `/projects/${p.slug}` })),
      { label: 'GitHub', href: profile.links.github },
    ],
    keys: ['project', 'repo', 'repository', 'github', 'built', ...projects.map((p) => p.title.toLowerCase().replace(/[^a-z0-9]/g, ''))],
    phrases: projects.map((p) => p.title),
  },
  {
    id: 'books',
    q: 'Books and prices',
    text: 'Books on Gumroad:',
    items: [
      ...books.map((b) => `${b.title} (${b.subtitle}): ${b.buy.map((x) => `${b.buy.length > 1 ? x.label + ' ' : ''}${x.price}`).join(', ')}`),
      `${javaBundle.label}: ${javaBundle.price}`,
    ],
    links: [
      ...books.flatMap((b) => b.buy.map((x) => ({ label: b.buy.length > 1 ? x.label : b.title, href: x.href }))),
      { label: javaBundle.label, href: javaBundle.href },
    ],
    keys: ['book', 'ebook', 'gumroad', 'buy', 'purchase', 'bundle', 'price', 'cost', 'author', 'written', 'wrote'],
    context: ['java', 'spring', 'boot', 'thread', 'concurrency', 'pattern', 'design', 'ai'],
    phrases: books.map((b) => b.title),
  },
  {
    id: 'previews',
    q: 'Free previews',
    text: 'Each book has a free preview you can read first.',
    links: books.map((b) => ({ label: b.title, href: b.previewPage })),
    keys: ['preview', 'sample', 'free', 'trial'],
    boost: 5,
  },
  {
    id: 'freelance',
    q: 'Freelance services',
    text: 'Freelance work, starting prices:',
    items: services.map((s) => `${s.title}: from ${s.price.inr} / ${s.price.usd}, ${s.timeline}`),
    links: [{ label: 'Freelance page', href: '/freelance' }, ...contactLinks],
    keys: ['freelance', 'freelancing', 'freelancer', 'service', 'hire', 'hiring', 'api', 'website', 'mvp', 'app', 'build', 'backend', 'chatbot', 'docker', 'deploy', 'deployment', 'cicd', 'quote', 'charge', 'rate'],
    phrases: services.map((s) => s.title),
  },
  {
    id: 'career',
    q: 'Resume and LinkedIn help',
    text: 'Career services, bookable online:',
    items: careerServices.map((s) => `${s.title}: ${s.price}. ${s.delivery}.`),
    links: [{ label: 'Book on the freelance page', href: '/freelance' }, ...contactLinks],
    keys: ['resume', 'cv', 'ats', 'linkedin', 'profile', 'career', 'combo'],
    context: [],
  },
  {
    id: 'contact',
    q: 'How to contact',
    text: `You can reach ${profile.shortName} by WhatsApp or email.`,
    links: [...contactLinks, { label: 'LinkedIn', href: profile.links.linkedin }, { label: 'GitHub', href: profile.links.github }],
    keys: ['contact', 'reach', 'email', 'mail', 'whatsapp', 'phone', 'number', 'call', 'message', 'connect', 'talk'],
  },
];
