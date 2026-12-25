import {
  formatIsoDate,
  getAllPosts,
  getCategoryMap,
  getPostUrl,
  getTagMap,
  getTopTags,
  stripMarkdownLinks,
  truncateWords,
} from '../../../lib/posts';

export async function GET() {
  const posts = await getAllPosts();
  const tagMap = getTagMap(posts);
  const categoryMap = getCategoryMap(posts);
  const now = new Date();
  const lastBuild = `${now.toISOString().slice(0, 10)} ${now.toISOString().slice(11, 19)}`;

  const payload = {
    site_stats: {
      total_posts: posts.length,
      total_tags: tagMap.size,
      total_categories: categoryMap.size,
      last_build: lastBuild,
      top_tags: getTopTags(posts, 5),
    },
    latest_posts: posts.slice(0, 5).map((post) => ({
      title: stripMarkdownLinks(post.data.title),
      url: getPostUrl(post),
      date: formatIsoDate(post.data.date),
      category: post.data.category || 'General',
      summary: truncateWords(post.data.summary || post.data.subtitle || '', 10),
    })),
    featured_projects: [
      { name: 'Bunker Clearance', status: 'LIVE', load: 100 },
      { name: 'Dashboard Experiment', status: 'ACTIVE', load: 88 },
      { name: 'Knowledge Graph', status: 'ACTIVE', load: 89 },
      { name: 'Modern Editorial', status: 'PRODUCTION', load: 100 },
    ],
  };

  return new Response(JSON.stringify(payload, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
