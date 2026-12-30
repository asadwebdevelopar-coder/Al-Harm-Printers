import { useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { PageBanner } from '../components/Layout';
import { useSiteContent } from '../context/SiteContentContext';

interface BlogPageProps {
  selectedPostId?: string | null;
  onSelectPost: (postId: string | null) => void;
  onOpenQuote: (subject?: string) => void;
}

const BLOG_CATEGORIES = [
  'All',
  'Business Cards',
  'Flex Printing',
  'Wedding Cards',
  'Brochures',
  'Stickers',
  'Printing Press',
];

export function BlogPage({
  selectedPostId,
  onSelectPost,
  onOpenQuote,
}: BlogPageProps) {
  const { content } = useSiteContent();
  const blogPosts = content.blogPosts;
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const dynamicCategories = Array.from(
    new Set([...BLOG_CATEGORIES, ...blogPosts.map((p) => p.category)])
  );

  const selectedPost = selectedPostId
    ? blogPosts.find((post) => post.id === selectedPostId) || null
    : null;

  if (selectedPost) {
    const relatedPosts = blogPosts.filter(
      (post) => post.id !== selectedPost.id
    ).slice(0, 3);

    return (
      <div className="bg-white">
        <PageBanner
          title={selectedPost.category}
          subtitle={selectedPost.title}
          image={selectedPost.image}
          imageAlt={selectedPost.title}
        />

        <article className="max-w-[820px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <button
            type="button"
            onClick={() => onSelectPost(null)}
            className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#0e5bd8] hover:text-[#0a4ab3] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to All Articles
          </button>

          <h1 className="mt-5 font-display font-bold text-[30px] sm:text-[38px] leading-tight tracking-tight text-[#0a2351] [text-wrap:balance]">
            {selectedPost.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-[13.5px] text-slate-500">
            <span className="font-semibold text-[#0e5bd8]">
              {selectedPost.category}
            </span>
            <span aria-hidden="true">·</span>
            <span>{selectedPost.date}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedPost.readTime}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedPost.author}</span>
          </div>

          <div className="mt-7 rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm bg-slate-100">
            <img
              src={selectedPost.image}
              alt={selectedPost.title}
              referrerPolicy="no-referrer"
              className="w-full h-[260px] sm:h-[380px] object-cover object-center"
            />
          </div>

          <div className="mt-8 space-y-5 text-[16px] leading-[1.75] text-slate-700">
            {selectedPost.content.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-10 bg-[#f3f7fe] border border-blue-100 rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-[20px] text-[#0a2351]">
                Need {selectedPost.category} Printing?
              </h2>
              <p className="mt-1 text-[14px] text-slate-600">
                Get fast rates and custom samples from Al Harm Printers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenQuote(selectedPost.category)}
              className="bg-[#0e5bd8] hover:bg-[#0a4ab3] text-white font-semibold text-[14px] px-6 py-2.5 rounded-full whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              Get Quote
            </button>
          </div>
        </article>

        <section className="bg-[#f8fbff] border-t border-slate-100">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h2 className="font-display font-bold text-[24px] sm:text-[26px] text-[#0a2351] mb-6">
              More Articles
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedPosts.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => onSelectPost(post.id)}
                  className="group text-left bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <img
                      src={post.image}
                      alt={post.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-[12.5px] text-slate-500">
                      <span className="font-semibold text-[#0e5bd8]">
                        {post.category}
                      </span>{' '}
                      · {post.readTime}
                    </p>
                    <h3 className="mt-1.5 font-display font-bold text-[17px] leading-snug text-[#0a2351] group-hover:text-[#0e5bd8] transition-colors">
                      {post.title}
                    </h3>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredPosts = blogPosts.filter((post) => {
    const matchesCategory =
      activeCategory === 'All' || post.category === activeCategory;
    const matchesQuery =
      !normalizedQuery ||
      post.title.toLowerCase().includes(normalizedQuery) ||
      post.excerpt.toLowerCase().includes(normalizedQuery) ||
      post.category.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesQuery;
  });

  const featuredPost =
    activeCategory === 'All' && !normalizedQuery ? filteredPosts[0] : null;
  const gridPosts = featuredPost ? filteredPosts.slice(1) : filteredPosts;

  return (
    <div className="bg-white">
      <PageBanner
        title="Our Blog"
        subtitle="Printing Tips, Guides & Industry Insights"
        image={content.hero.whyChooseImage}
        imageAlt="Printed brochures, catalogs, and color guides"
      />

      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Search & category filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-slate-100">
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter blog posts by category"
          >
            {dynamicCategories.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`px-3.5 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-[#0e5bd8] text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-700 hover:border-[#0e5bd8] hover:text-[#0e5bd8]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              aria-label="Search blog articles"
              className="w-full rounded-full border border-slate-200 bg-white pl-10 pr-4 py-2 text-[14px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0e5bd8] focus:ring-2 focus:ring-[#0e5bd8]/20"
            />
          </div>
        </div>

        {/* Featured Article Split */}
        {featuredPost && (
          <button
            type="button"
            onClick={() => onSelectPost(featuredPost.id)}
            className="mt-8 w-full group grid grid-cols-1 lg:grid-cols-12 items-stretch bg-[#f8fbff] border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 text-left cursor-pointer"
          >
            <div className="lg:col-span-6 overflow-hidden bg-slate-100">
              <img
                src={featuredPost.image}
                alt={featuredPost.title}
                referrerPolicy="no-referrer"
                className="w-full h-[240px] sm:h-[300px] lg:h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-2 text-[13px] text-slate-500">
                <span className="font-semibold text-[#0e5bd8]">
                  {featuredPost.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{featuredPost.date}</span>
                <span aria-hidden="true">·</span>
                <span>{featuredPost.readTime}</span>
              </div>
              <h2 className="mt-2.5 font-display font-bold text-[24px] sm:text-[28px] leading-snug text-[#0a2351] group-hover:text-[#0e5bd8] transition-colors">
                {featuredPost.title}
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                {featuredPost.excerpt}
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0e5bd8]">
                Read Article
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
          </button>
        )}

        {/* Articles Grid */}
        {gridPosts.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {gridPosts.map((post) => (
              <button
                key={post.id}
                type="button"
                onClick={() => onSelectPost(post.id)}
                className="group text-left bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-pointer flex flex-col"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                  <img
                    src={post.image}
                    alt={post.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-slate-500">
                    <span className="font-semibold text-[#0e5bd8]">
                      {post.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{post.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readTime}</span>
                  </div>
                  <h3 className="mt-2 font-display font-bold text-[19px] leading-snug text-[#0a2351] group-hover:text-[#0e5bd8] transition-colors">
                    {post.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-slate-600 flex-1">
                    {post.excerpt}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#0e5bd8]">
                    Read Article
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          !featuredPost && (
            <div className="mt-12 text-center py-12 bg-[#f8fbff] rounded-2xl border border-slate-100">
              <p className="font-display font-bold text-[20px] text-[#0a2351]">
                No matching articles found
              </p>
              <p className="mt-1 text-[14px] text-slate-600">
                Try clearing your search or choosing another category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                }}
                className="mt-4 px-5 py-2 rounded-full bg-[#0e5bd8] text-white text-[13.5px] font-semibold cursor-pointer hover:bg-[#0a4ab3]"
              >
                Reset Filters
              </button>
            </div>
          )
        )}
      </section>
    </div>
  );
}
