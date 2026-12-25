import {
  formatDate,
  getAllPosts,
  getPostUrl,
  stripMarkdownLinks,
} from '../../../lib/posts';

export async function GET() {
  const posts = await getAllPosts();
  const items = posts.map((post) => ({
    title: stripMarkdownLinks(post.data.title),
    url: getPostUrl(post),
    summary: (post.data.summary || post.data.subtitle || '').replace(/\s+/g, ' ').trim(),
    date: formatDate(post.data.date),
  }));

  return new Response(JSON.stringify(items, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
