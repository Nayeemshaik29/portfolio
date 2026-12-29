import type { PointerEvent, ReactNode } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';

type Group = { group: string; items: readonly string[] };

/* Real logos live in /public/tech. Anything without a public logo gets a drawn glyph below. */
const files: Record<string, string> = {
  Java: 'java.dv',
  'Spring Boot': 'spring-boot',
  'Spring Cloud': 'spring-cloud.dv',
  'Spring Security': 'spring-security',
  'JPA / Hibernate': 'hibernate.dv',
  'REST APIs': 'rest-apis',
  'Apache Kafka': 'kafka',
  PostgreSQL: 'postgresql.dv',
  MySQL: 'mysql.dv',
  MongoDB: 'mongodb.dv',
  Redis: 'redis.dv',
  Docker: 'docker.dv',
  'GitHub Actions': 'github-actions',
  'AWS EC2': 'aws.dv',
  'ELK Stack': 'elk.dv',
  JUnit: 'junit',
  Maven: 'maven.dv',
  Postman: 'postman.dv',
  Git: 'git.dv',
  React: 'react.dv',
  Angular: 'angular.dv',
  JavaScript: 'javascript.dv',
};

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const glyphs: Record<string, { color: string; node: ReactNode }> = {
  Resilience4j: {
    color: '#e11d48',
    node: (<g {...stroke}><path d="M32 6 54 14v16c0 14-9 23-22 28C19 53 10 44 10 30V14z" /><path d="M16 33h10l4-9 6 17 4-8h8" /></g>),
  },
  Eureka: {
    color: '#0ea5e9',
    node: (<g {...stroke}><circle cx="32" cy="32" r="6" /><circle cx="32" cy="32" r="16" /><circle cx="32" cy="32" r="26" /><path d="m32 32 17-17" /></g>),
  },
  'API Gateway': {
    color: '#7c3aed',
    node: (<g {...stroke}><path d="M10 56V30a22 22 0 0 1 44 0v26" /><path d="M2 32h18m24 0h18m-8-8 8 8-8 8M12 24l-8 8 8 8" /></g>),
  },
  OpenFeign: {
    color: '#16a34a',
    node: (<g {...stroke}><path d="M8 22h40m-8-9 9 9-9 9" /><path d="M56 42H16m8-9-9 9 9 9" /></g>),
  },
  Zipkin: {
    color: '#f97316',
    node: (<g {...stroke}><path d="M8 14h30M16 26h36M24 38h24M12 50h20" /></g>),
  },
  Mockito: {
    color: '#0d9488',
    node: (<g {...stroke}><path d="M22 6h20M26 6v16L10 50a6 6 0 0 0 5 9h34a6 6 0 0 0 5-9L38 22V6" /><path d="M20 42h24" /><path d="m27 50 4 4 8-9" /></g>),
  },
};

function Tile({ name, index, still }: { name: string; index: number; still: boolean }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 220, damping: 18, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 220, damping: 18, mass: 0.4 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [-18, 18]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [18, -18]);
  const glowX = useTransform(sx, [-0.5, 0.5], [0, 100]);
  const glowY = useTransform(sy, [-0.5, 0.5], [0, 100]);
  const shine = useMotionTemplate`radial-gradient(circle at ${glowX}% ${glowY}%, rgba(255,255,255,.75), transparent 55%)`;

  function move(e: PointerEvent<HTMLLIElement>) {
    if (still) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }
  function leave() {
    mx.set(0);
    my.set(0);
  }

  const file = files[name];
  const glyph = glyphs[name];

  return (
    <motion.li
      className="tech3d-tile"
      style={{ rotateX: still ? 0 : rotateX, rotateY: still ? 0 : rotateY, transformStyle: 'preserve-3d' }}
      initial={still ? false : { opacity: 0, y: 28, rotateX: -50, scale: 0.85 }}
      whileInView={still ? undefined : { opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ type: 'spring', stiffness: 140, damping: 16, delay: (index % 6) * 0.06 }}
      whileTap={still ? undefined : { scale: 0.94 }}
      onPointerMove={move}
      onPointerLeave={leave}
      title={name}
    >
      <motion.span className="tech3d-shine" style={{ backgroundImage: shine }} aria-hidden="true" />
      <motion.span
        className="tech3d-logo"
        style={{ transform: 'translateZ(46px)' }}
        animate={still ? undefined : { y: [0, -5, 0], rotateZ: [0, 1.5, 0, -1.5, 0] }}
        transition={still ? undefined : { duration: 4 + (index % 4) * 0.5, repeat: Infinity, ease: 'easeInOut', delay: (index % 7) * 0.25 }}
      >
        {file ? (
          <img src={`/tech/${file}.svg`} alt="" width="40" height="40" loading="lazy" decoding="async" draggable={false} />
        ) : glyph ? (
          <svg viewBox="0 0 64 64" width="40" height="40" style={{ color: glyph.color }} aria-hidden="true">{glyph.node}</svg>
        ) : (
          <span className="tech3d-mono">{name.slice(0, 2)}</span>
        )}
      </motion.span>
      <span className="tech3d-name" style={{ transform: 'translateZ(22px)' }}>{name}</span>
    </motion.li>
  );
}

export default function TechStack({ groups }: { groups: readonly Group[] }) {
  const reduce = useReducedMotion();
  const still = !!reduce;
  let n = 0;
  return (
    <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {groups.map((g) => (
        <div key={g.group} className="spotlight rounded-2xl border bg-card/60 p-6">
          <h3 className="font-mono text-xs tracking-widest text-muted-foreground uppercase">{g.group}</h3>
          <ul className="tech3d-grid mt-4">
            {g.items.map((s) => (
              <Tile key={s} name={s} index={n++} still={still} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
