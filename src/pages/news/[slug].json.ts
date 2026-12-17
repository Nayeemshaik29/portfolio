import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';

// Machine-readable copy of each edition. The newsletter sender reads this so emails match the site.
export const getStaticPaths = (async () => {
  const eds = await getCollection('news');
  return eds.map((e) => ({ params: { slug: e.id }, props: { data: e.data } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  new Response(JSON.stringify(props.data), { headers: { 'Content-Type': 'application/json' } });
