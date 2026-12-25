import {
  formatDate,
  getAllPosts,
  getPostSummary,
  getPostTitle,
  getPostUrl,
} from '../../../lib/posts';

export async function GET() {
  const posts = await getAllPosts();
  const items = posts.map((post) => ({
    title: getPostTitle(post),
    url: getPostUrl(post),
    summary: getPostSummary(post),
    date: formatDate(post.data.date),
  }));

  return new Response(JSON.stringify(items, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
