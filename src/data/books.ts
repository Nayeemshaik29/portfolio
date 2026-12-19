// My ebooks. Links go to Gumroad. Previews are the free 10-page PDFs, hosted in /public/books.
const g = (slug: string) => `https://bashanayeem.gumroad.com/l/${slug}`;

export interface BookBuy { label: string; price: string; href: string }
export interface Book {
  slug: string;
  title: string;
  subtitle: string;
  blurb: string;
  cover: string;
  pages?: string;
  preview: string;     // hosted PDF
  previewPage: string; // Gumroad free-preview page
  buy: BookBuy[];
}

export const books: Book[] = [
  {
    slug: 'patterns-that-pay-rent',
    title: 'Patterns That Pay Rent',
    subtitle: 'Java Design Patterns for Freshers',
    blurb: 'Plain English, real Java and ten interview questions per chapter. Learn the patterns that show up in real code and interviews.',
    cover: '/books/book1.webp',
    preview: '/books/patterns-that-pay-rent-preview.pdf',
    previewPage: g('onjil'),
    buy: [{ label: 'Buy the book', price: '$9', href: g('zwgnm') }],
  },
  {
    slug: 'threads-without-tears',
    title: 'Threads Without Tears',
    subtitle: 'Java Concurrency for Freshers',
    blurb: 'Threads, locks and executors explained simply, with runnable Java and ten interview questions per chapter.',
    cover: '/books/book2.webp',
    preview: '/books/threads-without-tears-preview.pdf',
    previewPage: g('qlfjzm'),
    buy: [{ label: 'Buy the book', price: '$6', href: g('hcwbfp') }],
  },
  {
    slug: 'spring-boot-no-way-home',
    title: 'Spring Boot: No Way Home',
    subtitle: 'Plain Notes of a Fresher Who Built 11 Services',
    blurb: 'Twenty chapters in two parts, from your first bean to Kafka, Kubernetes and Spring AI. Code that was compiled and run, ten interview questions with follow-ups and a one-page cheat sheet per chapter, with a Hollywood joke on each.',
    cover: '/books/book4.webp',
    pages: '435 pages in two parts',
    preview: '/books/spring-boot-no-way-home-preview.pdf',
    previewPage: g('ittreo'),
    buy: [
      { label: 'Part 1: Origin Story', price: '$9', href: g('rdtotq') },
      { label: 'Part 2: The Sequel', price: '$9', href: g('twflig') },
      { label: 'Both parts (bundle)', price: '$15', href: g('etbec') },
    ],
  },
];

export const javaBundle: BookBuy = { label: 'Patterns + Threads (bundle)', price: '$12', href: g('baawaa') };
