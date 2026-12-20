// Strict matcher for the helper chat: it only answers questions about Nayeem and this site.
// A question is accepted when the words it understands outnumber the words it does not.

export interface MatchTopic {
  id: string;
  keys: string[];      // words that point to this topic on their own
  context?: string[];  // count only with "you/Nayeem" or a key ("do you know java", "java book")
  phrases?: string[];  // exact titles
  boost?: number;      // wins a tie ("a sample of the book" is about previews)
}

const words = (s: string) =>
  s.toLowerCase().replace(/['’]s\b/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
const stem = (w: string) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);

const set = (s: string) => new Set(words(s).map(stem));
const STOP = set(`a an the is are was were be do does did can could will would should may what whats who whos how when where
  which why much many me my i we us of to for from in on at by with without about and or but so tell show give list share please any
  all some more have has had get got know knows see it its this that these those there here am let want need help write make some
  you your yours yourself he his him nayeem shaik basha kind type new now currently
  if just also would like looking interested available wanted wondering saw seen visited sir ok okay hi hello hey hii
  as im i m am currently open full time role roles`);
const PERSON = set('you your yours yourself he his him nayeem shaik basha');
const GREETING = set('hi hello hey hii namaste good morning afternoon evening');
const THANKS = set('thanks thank thankyou bye great nice cool awesome ok okay');

export function match(input: string, topics: MatchTopic[]): string | null {
  const tokens = words(input).map(stem);
  if (!tokens.length) return null;
  if (tokens.every((t) => GREETING.has(t) || t === 'there' || PERSON.has(t))) return 'hello';

  if (tokens.every((t) => THANKS.has(t) || PERSON.has(t) || t === 'so' || t === 'much')) return 'thanks';

  const has = (list: Set<string>) => tokens.some((t) => list.has(t));
  const person = has(PERSON);
  if (person && has(set('ai bot robot human')) && has(set('are r'))) return 'bot';
  if (person && has(set('role roles opportunity position opening job')) && has(set('open full looking available hiring'))) return 'open';
  // "Can I see your resume?" asks for his CV; "update my resume" asks for the paid service.
  if (person && has(set('resume cv')) && !has(set('my update rewrite fix review improve create write build make help service price cost'))) return 'cv';
  const text = ` ${tokens.join(' ')} `;
  const understood = new Set<string>();
  let best: string | null = null;
  let bestScore = 0;

  for (const topic of topics) {
    let score = 0;
    for (const phrase of topic.phrases ?? []) {
      const p = words(phrase).map(stem);
      if (text.includes(` ${p.join(' ')} `)) {
        p.forEach((w) => understood.add(w));
        score += 3 * p.length;
      }
    }
    const keys = new Set(topic.keys.map(stem));
    const aboutUs = person || tokens.some((t) => keys.has(t));
    const context = new Set(aboutUs ? (topic.context ?? []).flatMap(words).map(stem) : []);
    for (const t of new Set(tokens)) {
      if (keys.has(t)) { score += 2; understood.add(t); }
      else if (context.has(t)) { score += 1; understood.add(t); }
    }
    if (score > 0) score += topic.boost ?? 0;
    if (score > bestScore) { best = topic.id; bestScore = score; }
  }

  const unknown = new Set(tokens.filter((t) => !understood.has(t) && !STOP.has(t))).size;
  if (best) return understood.size > unknown ? best : null;
  // "Who are you?" / "Tell me about yourself"
  return person && unknown === 0 && tokens.some((t) => t === 'who' || t === 'about') ? 'about' : null;
}
