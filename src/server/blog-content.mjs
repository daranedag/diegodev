import createDOMPurify from 'dompurify';
import { JSDOM } from 'jsdom';
import { sanitizeBlogContent } from '../lib/blog-content.mjs';
import { SITE_ORIGIN } from '../lib/site-policy.mjs';

// Server-only inert DOM: no script execution, no resource loading, no user
// credentials. Reuse the parser per server instance, never article data.
const { window } = new JSDOM('', { url: SITE_ORIGIN });
const purifier = createDOMPurify(window);

export function sanitizeArticleSeed(post) {
    if (!post) return null;
    return {
        ...post,
        blog_post_translations: post.blog_post_translations?.map(translation => ({
            ...translation,
            content: sanitizeBlogContent(translation.content, purifier, window.document),
        })),
    };
}
