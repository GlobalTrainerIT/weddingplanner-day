import { ArrowRight, ArrowLeft, Share2, Calendar, Heart } from 'lucide-react';
import type { BlogContent } from '../lib/blogTypes';
import { BLOG_CONTENT_BATCH0 } from '../lib/blogContentBatch0';
import { BLOG_CONTENT_BATCH1 } from '../lib/blogContentBatch1';
import { BLOG_CONTENT_BATCH2 } from '../lib/blogContentBatch2';
import { BLOG_CONTENT_BATCH3 } from '../lib/blogContentBatch3';
import BlogEmailCapture from './BlogEmailCapture';
import { PUBLISHED_BLOG_POSTS } from '../lib/blogIndex';

export type { BlogContent };

export const BLOG_CONTENT: Record<string, BlogContent> = {
  ...BLOG_CONTENT_BATCH0,
  ...BLOG_CONTENT_BATCH1,
  ...BLOG_CONTENT_BATCH2,
  ...BLOG_CONTENT_BATCH3,
};

export { ALL_BLOG_POSTS, PUBLISHED_BLOG_POSTS } from '../lib/blogIndex';

interface BlogPostPageProps {
  slug: string;
  onGetStarted: () => void;
  onLogin?: () => void;
}

export function BlogPostPage({ slug, onGetStarted }: BlogPostPageProps) {
  const content = BLOG_CONTENT[slug];
  if (!content) return null;

  const relatedPosts = content.relatedSlugs
    .map(s => PUBLISHED_BLOG_POSTS.find(p => p.slug === s))
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-white font-sans">
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2">
            <Heart size={18} className="text-[#8a6d3b] fill-[#c9a96e]" />
            <span className="font-serif text-2xl text-[#2a1f15]">Vow</span>
          </a>
          <div className="hidden md:flex items-center gap-6 text-sm text-[#5d4e3e]">
            <a href="/#features" className="hover:text-[#8a6d3b] transition-colors">Features</a>
            <a href="/#pricing" className="hover:text-[#8a6d3b] transition-colors">Pricing</a>
            <a href="/blog" className="hover:text-[#8a6d3b] transition-colors">Blog</a>
            <a href="/for-planners" className="hover:text-[#8a6d3b] transition-colors">For Planners</a>
          </div>
          <button onClick={onGetStarted} className="flex items-center gap-2 bg-[#8a6d3b] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[#7a6030] transition-colors">
            Start planning free <ArrowRight size={15} />
          </button>
        </div>
      </nav>

      <div className="w-full h-72 md:h-96 overflow-hidden">
        <img src={content.image} alt={content.title} className="w-full h-full object-cover" />
      </div>

      <div className="max-w-3xl mx-auto px-6 py-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-[#6b5d4f] mb-6">
          <a href="/" className="hover:text-[#8a6d3b] transition-colors">Home</a>
          <span>/</span>
          <a href="/blog" className="hover:text-[#8a6d3b] transition-colors">Blog</a>
          <span>/</span>
          <span className="text-[#8a6d3b]">{content.cat}</span>
        </nav>

        <a href="/blog" className="inline-flex items-center gap-1.5 text-[#8a6d3b] text-sm hover:text-[#b8955a] transition-colors mb-6">
          <ArrowLeft size={14} /> Back to Blog
        </a>

        <div className="mb-8">
          <span className="text-xs bg-[#c9a96e]/10 text-[#8a6d3b] px-2 py-0.5 rounded-full">{content.cat}</span>
          <h1 className="font-serif text-4xl text-[#2a1f15] mt-4 mb-3">{content.title}</h1>
          <div className="flex items-center gap-4 py-4 border-y border-stone-100">
            <div className="w-9 h-9 rounded-full bg-[#c9a96e]/10 border border-[#c9a96e]/20 flex items-center justify-center flex-shrink-0">
              <Heart size={14} className="text-[#8a6d3b] fill-[#c9a96e]" />
            </div>
            <div>
              <div className="text-[#2a1f15] text-sm font-medium">Vow Editorial Team</div>
              <div className="text-[#6b5d4f] text-xs flex items-center gap-2"><Calendar size={11} /> {content.date} · {content.readTime}</div>
            </div>
            <button onClick={() => navigator.clipboard?.writeText(window.location.href)} className="ml-auto flex items-center gap-1.5 text-[#6b5d4f] hover:text-[#8a6d3b] transition-colors text-xs border border-stone-200 px-3 py-1.5 rounded-lg">
              <Share2 size={13} /> Share
            </button>
          </div>
        </div>

        <p className="text-[#5d4e3e] text-lg mb-10 leading-relaxed">{content.excerpt}</p>

        {content.sections.map((s, i) => (
          <div key={s.heading} className="mb-8">
            <h2 className="font-serif text-2xl text-[#2a1f15] mb-3">{s.heading}</h2>
            <div
              className="text-[#5d4e3e] leading-relaxed [&_a]:text-[#8a6d3b] [&_a]:underline [&_a:hover]:text-[#b8955a] [&_strong]:text-[#2a1f15] [&_strong]:font-semibold"
              dangerouslySetInnerHTML={{ __html: s.body }}
            />
            {i === Math.floor(content.sections.length / 2) - 1 && (
              <BlogEmailCapture sourcePost={slug} placement="mid" />
            )}
          </div>
        ))}

        <BlogEmailCapture sourcePost={slug} placement="end" />

        {/* Internal links to feature + tool */}
        <div className="bg-[#faf9f7] border border-stone-200 rounded-2xl p-6 mt-12">
          <h3 className="font-serif text-xl text-[#2a1f15] mb-4">Keep planning with Vow</h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <a href={content.featureLink.href} className="flex-1 inline-flex items-center justify-center gap-2 bg-[#8a6d3b] text-white px-6 py-3 rounded-xl text-sm font-medium hover:bg-[#7a6030] transition-colors">
              {content.featureLink.label} <ArrowRight size={14} />
            </a>
            <a href={content.toolLink.href} className="flex-1 inline-flex items-center justify-center gap-2 border-2 border-[#c9a96e] text-[#8a6d3b] px-6 py-3 rounded-xl text-sm font-medium hover:bg-[#c9a96e]/5 transition-colors">
              {content.toolLink.label} <ArrowRight size={14} />
            </a>
          </div>
          <button onClick={onGetStarted} className="mt-3 w-full text-center text-sm text-[#6b5d4f] hover:text-[#8a6d3b] transition-colors">
            Or sign up free to start planning your wedding →
          </button>
        </div>

        {/* Related posts */}
        <div className="mt-16">
          <h3 className="font-serif text-2xl text-[#2a1f15] mb-6">Related Articles</h3>
          <div className="grid md:grid-cols-3 gap-5">
            {relatedPosts.map(p => p && (
              <a key={p.slug} href={`/blog/${p.slug}`} className="group block border border-stone-200 rounded-xl overflow-hidden hover:border-[#c9a96e]/40 hover:shadow-sm transition-all">
                <div className="h-28 overflow-hidden">
                  <img src={p.image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-4">
                  <span className="text-xs bg-[#c9a96e]/10 text-[#8a6d3b] px-2 py-0.5 rounded-full">{p.cat}</span>
                  <p className="text-[#2a1f15] text-sm font-medium mt-2 group-hover:text-[#8a6d3b] transition-colors leading-tight">{p.title}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>

      <footer className="bg-[#1a1510] text-white py-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <Heart size={18} className="text-[#8a6d3b] fill-[#c9a96e]" />
          <span className="font-serif text-2xl">Vow</span>
        </div>
        <div className="flex flex-wrap justify-center gap-4 text-sm text-[#c0a880]">
          <a href="/" className="hover:text-[#8a6d3b] transition-colors">Home</a>
          <a href="/features/budget-tracker" className="hover:text-[#8a6d3b] transition-colors">Budget Tracker</a>
          <a href="/features/guest-list" className="hover:text-[#8a6d3b] transition-colors">Guest List</a>
          <a href="/blog" className="hover:text-[#8a6d3b] transition-colors">Blog</a>
        </div>
        <div className="mt-4 text-[#a08868] text-xs">&copy; {new Date().getFullYear()} Vow Wedding Planner</div>
      </footer>
    </div>
  );
}
