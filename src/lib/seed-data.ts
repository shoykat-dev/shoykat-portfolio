import type { BlogPost, Profile, Project, Skill, TimelineItem } from "./types";

/**
 * Fallback/demo content used only when Supabase environment variables are not
 * configured yet, so the interface can be previewed and built locally.
 * In production the same content is seeded into Supabase (supabase/migrations)
 * and every public page reads from the database. Edit live content in /admin.
 */
export const seedProfile: Profile = {
  name: "Shoykat Hossain Sabbir",
  headline: "WordPress Developer",
  bio: "WordPress developer based in Mirpur, Dhaka. I build fast, secure business websites and WooCommerce stores with Elementor, Crocoblock and clean custom code — and I am expanding into modern full-stack development with Next.js, TypeScript and Supabase while completing my BSc in CSE at Uttara University.",
  location: "Mirpur, Dhaka, Bangladesh",
  email: "developer.shoykat@gmail.com",
  phone: "+880 1727-340043",
  availability: "Available for WordPress and WooCommerce projects",
  githubUsername: "shoykat-dev",
  resumeUrl: "/resume.pdf",
  photoUrl: "/profile.jpg",
  socials: { github: "https://github.com/shoykat-dev" },
};

const tag = (name: string) => ({ name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "") });

export const seedProjects: Project[] = [
  {
    id: "seed-leadgen-pro",
    slug: "leadgen-pro",
    title: "LeadGen Pro",
    summary: "OpenStreetMap-based lead generation tool that finds real businesses without websites, with contact channels and CSV export.",
    description: "LeadGen Pro helps find potential web-design clients from real open map and places data. Users pick a country, region and business category, filter businesses that have no website in their directory record, review the best available contact channel for each lead, and export the list to CSV for outreach.",
    architectureNotes: "Next.js and TypeScript front end deployed on Vercel, backed by a Turso (libSQL) database holding imported Overture Maps Places records. Search runs against indexed location and category fields; results are paginated server-side so large datasets stay fast. A separate checker process verifies listed business websites and flags broken or outdated ones.",
    challenges: "The hardest part was scale on a free tier: millions of place records had to be imported within strict write and storage quotas, so imports were batched, indexed carefully and prioritised by country. Data quality was the other challenge — contact details are shown exactly as recorded, with missing values labelled instead of invented.",
    coverImageUrl: "/projects/leadgen-pro.svg",
    liveUrl: "https://leadgen-pro-sabbir.vercel.app/",
    githubUrl: "https://github.com/shoykat-dev/leadgen-pro",
    featured: true,
    status: "published",
    viewCount: 0,
    sortOrder: 1,
    tags: [tag("Next.js"), tag("TypeScript"), tag("Database"), tag("CSV Export")],
  },
  {
    id: "seed-portfolio-platform",
    slug: "personal-portfolio-platform",
    title: "Personal Portfolio Platform",
    summary: "This website: a database-backed portfolio with a secure admin dashboard, Markdown blog, analytics and GitHub integration.",
    description: "A production-style personal portfolio built as a university project. Projects, blog posts, skills, timeline entries and contact messages all live in a Postgres database and are managed from a protected admin dashboard instead of being hardcoded.",
    architectureNotes: "Next.js App Router with TypeScript and Tailwind CSS, deployed on Vercel. Supabase provides Postgres, JWT-based authentication and cloud image storage, with Row Level Security so the public can only read published content and submit messages. Blog content is Markdown rendered with syntax-highlighted code blocks; the GitHub section reads live repositories from the GitHub REST API with caching and a graceful fallback.",
    challenges: "Keeping the admin secure without locking out the owner meant combining middleware route protection, server-side authorization checks on every mutation, and database-level RLS policies. View counting also needed deduplication so refreshes do not inflate analytics.",
    coverImageUrl: "/projects/portfolio-platform.svg",
    liveUrl: "https://shoykat-portfolio.vercel.app/",
    githubUrl: "https://github.com/shoykat-dev/shoykat-portfolio",
    featured: true,
    status: "published",
    viewCount: 0,
    sortOrder: 2,
    tags: [tag("Next.js"), tag("TypeScript"), tag("Supabase"), tag("Tailwind CSS")],
  },
  {
    id: "seed-existing-portfolio",
    slug: "existing-portfolio-website",
    title: "Existing Portfolio Website",
    summary: "My earlier personal portfolio website, deployed on Vercel, presenting services, skills and contact details.",
    description: "The previous version of my online portfolio, used for job applications and client outreach. It presents my WordPress development services, skills and contact information in a single-page layout.",
    architectureNotes: "Static front-end site deployed on Vercel with a responsive layout, section-based navigation and direct contact links. This project later became the content base for the database-backed portfolio platform.",
    challenges: "Presenting WordPress, WooCommerce and optimisation services clearly to non-technical visitors, while keeping the page fast and readable on mobile connections.",
    coverImageUrl: "/projects/existing-portfolio.svg",
    liveUrl: "https://shoykat-protfolio.vercel.app/",
    githubUrl: "https://github.com/shoykat-dev",
    featured: false,
    status: "published",
    viewCount: 0,
    sortOrder: 3,
    tags: [tag("HTML5/CSS3"), tag("JavaScript"), tag("Responsive Design")],
  },
  {
    id: "seed-woocommerce-store",
    slug: "woocommerce-store-build",
    title: "WooCommerce Store Build",
    summary: "Editable case-study entry: a complete WooCommerce store setup with product catalogue, checkout and payment-ready configuration.",
    description: "A representative WooCommerce build covering store setup, product and category structure, cart and checkout flow, shipping and tax settings, and a mobile-first storefront designed with Elementor. Replace this entry from the admin dashboard with a specific store when sharing it publicly.",
    architectureNotes: "WordPress with WooCommerce as the commerce engine, Elementor Pro for storefront templates, and Crocoblock/JetEngine for dynamic product listings and filters. Checkout is kept short, with guest checkout and clear order notifications.",
    challenges: "Balancing a rich product catalogue with page speed: image sizing, caching and limiting heavy widgets on shop and product pages keep the store responsive on mobile.",
    coverImageUrl: "/projects/woocommerce-store.svg",
    liveUrl: "https://shoykat-protfolio.vercel.app/",
    githubUrl: "https://github.com/shoykat-dev",
    featured: false,
    status: "published",
    viewCount: 0,
    sortOrder: 4,
    tags: [tag("WordPress"), tag("WooCommerce"), tag("Elementor")],
  },
  {
    id: "seed-elementor-business",
    slug: "elementor-business-website",
    title: "Elementor Business Website",
    summary: "Editable case-study entry: a responsive business website built from a Figma design with Elementor Pro.",
    description: "A representative business-website build: Figma design converted into a pixel-faithful, responsive WordPress site with service pages, lead-capture forms, WhatsApp contact entry points and basic on-page SEO. Replace this entry from the admin dashboard with a specific client site when sharing it publicly.",
    architectureNotes: "WordPress with Elementor Pro theme builder for header, footer and page templates, reusable section templates for consistency, and custom CSS only where the builder cannot reach. Forms route enquiries to email with spam protection.",
    challenges: "Keeping the design identical across desktop, tablet and mobile breakpoints without duplicating sections, and keeping the builder output light enough for fast loading.",
    coverImageUrl: "/projects/elementor-business.svg",
    liveUrl: "https://shoykat-protfolio.vercel.app/",
    githubUrl: "https://github.com/shoykat-dev",
    featured: false,
    status: "published",
    viewCount: 0,
    sortOrder: 5,
    tags: [tag("WordPress"), tag("Elementor"), tag("Figma to WordPress")],
  },
  {
    id: "seed-speed-seo",
    slug: "wordpress-speed-seo-optimization",
    title: "WordPress Speed & SEO Optimization",
    summary: "Editable case-study entry: performance and technical SEO work for an existing WordPress site.",
    description: "A representative optimisation engagement: auditing slow pages, fixing image and script loading, configuring caching, cleaning up plugins, and correcting technical SEO basics such as titles, meta descriptions, sitemap and internal linking. Replace this entry from the admin dashboard with a specific site when sharing it publicly.",
    architectureNotes: "Work is done in layers — hosting and PHP settings first, then caching and asset optimisation, then image compression and lazy loading, and finally on-page SEO structure — measuring after each layer so changes stay attributable.",
    challenges: "Speed fixes can break layouts and checkout flows, so every change is tested on key templates, and aggressive optimisation is avoided where it risks functionality.",
    coverImageUrl: "/projects/speed-seo.svg",
    liveUrl: "https://shoykat-protfolio.vercel.app/",
    githubUrl: "https://github.com/shoykat-dev",
    featured: false,
    status: "published",
    viewCount: 0,
    sortOrder: 6,
    tags: [tag("WordPress"), tag("Speed Optimization"), tag("SEO")],
  },
];

export const seedBlogPosts: BlogPost[] = [
  {
    id: "seed-blog-wordpress-speed",
    slug: "wordpress-speed-checklist",
    title: "A Practical WordPress Speed Checklist",
    excerpt: "The order I follow when a WordPress site feels slow: measure first, then fix hosting, caching, images and scripts layer by layer.",
    contentMd: `## Measure before you change anything

Run the page through a speed test and note the largest contentful paint, total page weight and number of requests. Without a baseline you cannot tell which change actually helped.

## Fix in layers

1. **Hosting and PHP** — use a current PHP version and enough memory for WooCommerce or Elementor.
2. **Caching** — enable page caching and object caching where the host supports it.
3. **Images** — resize to the displayed size, compress, and lazy-load below-the-fold images.
4. **Scripts and styles** — remove unused plugins and delay non-critical JavaScript.

## A small helper for image sizes

When building custom templates, always request a sensible image size instead of the original upload:

\`\`\`php
<?php
// Ask WordPress for a resized version, not the full-size original.
echo wp_get_attachment_image(
    get_post_thumbnail_id(),
    'large',
    false,
    ['loading' => 'lazy', 'decoding' => 'async']
);
\`\`\`

## Re-measure and stop

After each layer, measure again. Stop when the page is fast enough for real visitors — chasing a perfect score often breaks layouts or checkout flows.`,
    coverImageUrl: "/blog/wordpress-speed.svg",
    category: "WordPress",
    tags: ["wordpress", "performance", "seo"],
    status: "published",
    viewCount: 0,
    publishedAt: "2026-11-20T00:00:00.000Z",
  },
  {
    id: "seed-blog-elementor-workflow",
    slug: "figma-to-elementor-workflow",
    title: "My Figma to Elementor Workflow",
    excerpt: "How I turn a Figma design into a responsive Elementor site without duplicating sections for every breakpoint.",
    contentMd: `## Start with global styles

Before building pages, I set the site's fonts, colours and button styles globally in Elementor. Every section then inherits the design system, so a colour change later takes minutes instead of hours.

## Build sections once, adapt with responsive controls

Each section is built for desktop first, then adjusted at tablet and mobile breakpoints using spacing, column widths and typography controls. Duplicating a section per device creates maintenance debt — three copies to update forever.

## Keep the builder output light

- Reuse templates for repeated blocks such as service cards and testimonials.
- Use custom CSS only where the builder cannot express the design.
- Compress images before upload and set explicit dimensions.

## Final checks

I test the header, forms and checkout or contact flow on a real phone width, check tap targets, and confirm the page has one clear heading structure for SEO.`,
    coverImageUrl: "/blog/figma-elementor.svg",
    category: "Web Design",
    tags: ["elementor", "figma", "wordpress"],
    status: "published",
    viewCount: 0,
    publishedAt: "2026-11-28T00:00:00.000Z",
  },
  {
    id: "seed-blog-nextjs-supabase",
    slug: "nextjs-supabase-portfolio-notes",
    title: "Notes on Building a Portfolio with Next.js and Supabase",
    excerpt: "What I learned building this database-backed portfolio: Row Level Security, server actions and honest fallbacks.",
    contentMd: `## Why a database for a portfolio?

Hardcoded project arrays are fine until you want to edit content without redeploying. With Supabase Postgres behind the site, projects, posts, skills and messages are managed from an admin dashboard.

## Row Level Security is the real gatekeeper

The browser uses a public anon key, so the database itself must decide what is allowed:

\`\`\`sql
-- Anyone may read published projects; only the admin may change them.
create policy "public read published projects"
  on public.projects for select
  using (status = 'published');
\`\`\`

Admin writes additionally check the signed-in user's email on the server for every mutation. Middleware alone is never the only line of defence.

## Honest fallbacks

If the database is not configured yet, the site renders clearly-labelled seed content for preview, while admin and contact actions report that setup is required instead of pretending to save. That honesty matters more than a fake success message.`,
    coverImageUrl: "/blog/nextjs-supabase.svg",
    category: "Development",
    tags: ["nextjs", "supabase", "typescript"],
    status: "published",
    viewCount: 0,
    publishedAt: "2026-12-05T00:00:00.000Z",
  },
];

export const seedSkills: Skill[] = [
  { id: "seed-skill-wordpress", name: "WordPress", category: "CMS", proficiency: 92, sortOrder: 1 },
  { id: "seed-skill-elementor", name: "Elementor Pro", category: "Page Builder", proficiency: 90, sortOrder: 2 },
  { id: "seed-skill-woocommerce", name: "WooCommerce", category: "E-commerce", proficiency: 85, sortOrder: 3 },
  { id: "seed-skill-crocoblock", name: "Crocoblock / JetEngine", category: "Dynamic Content", proficiency: 82, sortOrder: 4 },
  { id: "seed-skill-html-css", name: "HTML5 / CSS3", category: "Frontend", proficiency: 88, sortOrder: 5 },
  { id: "seed-skill-javascript", name: "JavaScript", category: "Frontend", proficiency: 70, sortOrder: 6 },
  { id: "seed-skill-php", name: "PHP", category: "Backend", proficiency: 65, sortOrder: 7 },
  { id: "seed-skill-figma", name: "Figma to WordPress", category: "Web Design", proficiency: 86, sortOrder: 8 },
  { id: "seed-skill-speed", name: "Site Speed Optimization", category: "Performance", proficiency: 84, sortOrder: 9 },
  { id: "seed-skill-seo", name: "SEO & Security", category: "Growth", proficiency: 78, sortOrder: 10 },
  { id: "seed-skill-nextjs", name: "Next.js / TypeScript", category: "Full-stack", proficiency: 62, sortOrder: 11 },
];

export const seedTimeline: TimelineItem[] = [
  {
    id: "seed-timeline-job",
    type: "experience",
    title: "WordPress Developer",
    organization: "Softvence Omega (Betopia Group)",
    location: "Mirpur, Dhaka",
    startDate: "2025-01-01",
    endDate: null,
    isCurrent: true,
    summary: "Building and maintaining WordPress and WooCommerce websites for business clients.",
    details: "Day-to-day work includes Elementor Pro page building, WooCommerce store setup, Crocoblock/JetEngine dynamic listings, Figma-to-WordPress conversion, site speed optimisation, and SEO and security hardening. I also coordinate with designers and clients to ship pages that stay fast and easy to update.",
    sortOrder: 1,
  },
  {
    id: "seed-timeline-bsc",
    type: "education",
    title: "BSc in Computer Science & Engineering (running)",
    organization: "Uttara University",
    location: "Dhaka, Bangladesh",
    startDate: "2024-01-01",
    endDate: null,
    isCurrent: true,
    summary: "Undergraduate CSE studies alongside professional WordPress development work.",
    details: "Coursework and projects cover programming, databases, web technologies and computer systems. This portfolio platform — a database-backed Next.js and Supabase application with a secure admin dashboard — was built as a university project.",
    sortOrder: 2,
  },
  {
    id: "seed-timeline-diploma",
    type: "education",
    title: "Diploma in Computer Science & Engineering",
    organization: "Magura Polytechnic Institute",
    location: "Magura, Bangladesh",
    startDate: "2020-01-01",
    endDate: "2024-12-31",
    isCurrent: false,
    summary: "Four-year diploma in CSE, completed 2020–2024.",
    details: "The diploma built my foundation in programming, web development, databases and computer networks, and led directly into professional WordPress development.",
    sortOrder: 3,
  },
  {
    id: "seed-timeline-ssc",
    type: "education",
    title: "SSC Vocational (General Mechanics)",
    organization: "Bangladesh Technical Education Board",
    location: "Bangladesh",
    startDate: "2018-01-01",
    endDate: "2020-12-31",
    isCurrent: false,
    summary: "Secondary School Certificate, vocational stream, completed in 2020.",
    details: "Vocational secondary education in General Mechanics, which started my path into technical studies and later computer science.",
    sortOrder: 4,
  },
];
