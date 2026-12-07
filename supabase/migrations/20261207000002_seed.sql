-- Portfolio Project seed content. Run after 20261207000001_schema.sql.
-- Mirrors src/lib/seed-data.ts (the local preview fallback). Edit live
-- content afterwards from the /admin dashboard. Safe to re-run: rows are
-- upserted by slug/name where a natural key exists.

insert into public.site_profile (name, headline, bio, location, email, github_username, resume_url, photo_url, socials)
select 'Shoykat Hossain Sabbir', 'WordPress Developer', 'WordPress developer based in Mirpur, Dhaka. I build fast, secure business websites and WooCommerce stores with Elementor, Crocoblock and clean custom code — and I am expanding into modern full-stack development with Next.js, TypeScript and Supabase while completing my BSc in CSE at Uttara University.', 'Mirpur, Dhaka, Bangladesh', 'developer.shoykat@gmail.com', 'shoykat-dev', '/resume.pdf', '/profile.jpg', '{"github":"https://github.com/shoykat-dev"}'::jsonb
where not exists (select 1 from public.site_profile);

insert into public.projects (slug, title, summary, description, architecture_notes, challenges, cover_image_url, live_url, github_url, featured, status, sort_order)
values ('leadgen-pro', 'LeadGen Pro', 'OpenStreetMap-based lead generation tool that finds real businesses without websites, with contact channels and CSV export.', 'LeadGen Pro helps find potential web-design clients from real open map and places data. Users pick a country, region and business category, filter businesses that have no website in their directory record, review the best available contact channel for each lead, and export the list to CSV for outreach.', 'Next.js and TypeScript front end deployed on Vercel, backed by a Turso (libSQL) database holding imported Overture Maps Places records. Search runs against indexed location and category fields; results are paginated server-side so large datasets stay fast. A separate checker process verifies listed business websites and flags broken or outdated ones.', 'The hardest part was scale on a free tier: millions of place records had to be imported within strict write and storage quotas, so imports were batched, indexed carefully and prioritised by country. Data quality was the other challenge — contact details are shown exactly as recorded, with missing values labelled instead of invented.', '/projects/leadgen-pro.svg', 'https://leadgen-pro-sabbir.vercel.app/', 'https://github.com/shoykat-dev/leadgen-pro', true, 'published', 1)
on conflict (slug) do update set title = excluded.title, summary = excluded.summary,
  description = excluded.description, architecture_notes = excluded.architecture_notes,
  challenges = excluded.challenges, cover_image_url = excluded.cover_image_url,
  live_url = excluded.live_url, github_url = excluded.github_url,
  featured = excluded.featured, status = excluded.status, sort_order = excluded.sort_order;

insert into public.tags (name, slug) values ('Next.js', 'next-js') on conflict (slug) do nothing;
insert into public.project_tags (project_id, tag_id)
select p.id, t.id from public.projects p, public.tags t
where p.slug = 'leadgen-pro' and t.slug = 'next-js'
on conflict do nothing;
insert into public.tags (name, slug) values ('TypeScript', 'typescript') on conflict (slug) do nothing;
insert into public.project_tags (project_id, tag_id)
select p.id, t.id from public.projects p, public.tags t
where p.slug = 'leadgen-pro' and t.slug = 'typescript'
on conflict do nothing;
insert into public.tags (name, slug) values ('Database', 'database') on conflict (slug) do nothing;
insert into public.project_tags (project_id, tag_id)
select p.id, t.id from public.projects p, public.tags t
where p.slug = 'leadgen-pro' and t.slug = 'database'
on conflict do nothing;
insert into public.tags (name, slug) values ('CSV Export', 'csv-export') on conflict (slug) do nothing;
insert into public.project_tags (project_id, tag_id)
select p.id, t.id from public.projects p, public.tags t
where p.slug = 'leadgen-pro' and t.slug = 'csv-export'
on conflict do nothing;

insert into public.projects (slug, title, summary, description, architecture_notes, challenges, cover_image_url, live_url, github_url, featured, status, sort_order)
values ('personal-portfolio-platform', 'Personal Portfolio Platform', 'This website: a database-backed portfolio with a secure admin dashboard, Markdown blog, analytics and GitHub integration.', 'A production-style personal portfolio built as a university project. Projects, blog posts, skills, timeline entries and contact messages all live in a Postgres database and are managed from a protected admin dashboard instead of being hardcoded.', 'Next.js App Router with TypeScript and Tailwind CSS, deployed on Vercel. Supabase provides Postgres, JWT-based authentication and cloud image storage, with Row Level Security so the public can only read published content and submit messages. Blog content is Markdown rendered with syntax-highlighted code blocks; the GitHub section reads live repositories from the GitHub REST API with caching and a graceful fallback.', 'Keeping the admin secure without locking out the owner meant combining middleware route protection, server-side authorization checks on every mutation, and database-level RLS policies. View counting also needed deduplication so refreshes do not inflate analytics.', '/projects/portfolio-platform.svg', null, 'https://github.com/shoykat-dev', true, 'published', 2)
on conflict (slug) do update set title = excluded.title, summary = excluded.summary,
  description = excluded.description, architecture_notes = excluded.architecture_notes,
  challenges = excluded.challenges, cover_image_url = excluded.cover_image_url,
  live_url = excluded.live_url, github_url = excluded.github_url,
  featured = excluded.featured, status = excluded.status, sort_order = excluded.sort_order;

insert into public.tags (name, slug) values ('Next.js', 'next-js') on conflict (slug) do nothing;
insert into public.project_tags (project_id, tag_id)
select p.id, t.id from public.projects p, public.tags t
where p.slug = 'personal-portfolio-platform' and t.slug = 'next-js'
on conflict do nothing;
insert into public.tags (name, slug) values ('TypeScript', 'typescript') on conflict (slug) do nothing;
insert into public.project_tags (project_id, tag_id)
select p.id, t.id from public.projects p, public.tags t
where p.slug = 'personal-portfolio-platform' and t.slug = 'typescript'
on conflict do nothing;
insert into public.tags (name, slug) values ('Supabase', 'supabase') on conflict (slug) do nothing;
insert into public.project_tags (project_id, tag_id)
select p.id, t.id from public.projects p, public.tags t
where p.slug = 'personal-portfolio-platform' and t.slug = 'supabase'
on conflict do nothing;
insert into public.tags (name, slug) values ('Tailwind CSS', 'tailwind-css') on conflict (slug) do nothing;
insert into public.project_tags (project_id, tag_id)
select p.id, t.id from public.projects p, public.tags t
where p.slug = 'personal-portfolio-platform' and t.slug = 'tailwind-css'
on conflict do nothing;

insert into public.projects (slug, title, summary, description, architecture_notes, challenges, cover_image_url, live_url, github_url, featured, status, sort_order)
values ('existing-portfolio-website', 'Existing Portfolio Website', 'My earlier personal portfolio website, deployed on Vercel, presenting services, skills and contact details.', 'The previous version of my online portfolio, used for job applications and client outreach. It presents my WordPress development services, skills and contact information in a single-page layout.', 'Static front-end site deployed on Vercel with a responsive layout, section-based navigation and direct contact links. This project later became the content base for the database-backed portfolio platform.', 'Presenting WordPress, WooCommerce and optimisation services clearly to non-technical visitors, while keeping the page fast and readable on mobile connections.', '/projects/existing-portfolio.svg', 'https://shoykat-protfolio.vercel.app/', 'https://github.com/shoykat-dev', false, 'published', 3)
on conflict (slug) do update set title = excluded.title, summary = excluded.summary,
  description = excluded.description, architecture_notes = excluded.architecture_notes,
  challenges = excluded.challenges, cover_image_url = excluded.cover_image_url,
  live_url = excluded.live_url, github_url = excluded.github_url,
  featured = excluded.featured, status = excluded.status, sort_order = excluded.sort_order;

insert into public.tags (name, slug) values ('HTML5/CSS3', 'html5-css3') on conflict (slug) do nothing;
insert into public.project_tags (project_id, tag_id)
select p.id, t.id from public.projects p, public.tags t
where p.slug = 'existing-portfolio-website' and t.slug = 'html5-css3'
on conflict do nothing;
insert into public.tags (name, slug) values ('JavaScript', 'javascript') on conflict (slug) do nothing;
insert into public.project_tags (project_id, tag_id)
select p.id, t.id from public.projects p, public.tags t
where p.slug = 'existing-portfolio-website' and t.slug = 'javascript'
on conflict do nothing;
insert into public.tags (name, slug) values ('Responsive Design', 'responsive-design') on conflict (slug) do nothing;
insert into public.project_tags (project_id, tag_id)
select p.id, t.id from public.projects p, public.tags t
where p.slug = 'existing-portfolio-website' and t.slug = 'responsive-design'
on conflict do nothing;

insert into public.projects (slug, title, summary, description, architecture_notes, challenges, cover_image_url, live_url, github_url, featured, status, sort_order)
values ('woocommerce-store-build', 'WooCommerce Store Build', 'Editable case-study entry: a complete WooCommerce store setup with product catalogue, checkout and payment-ready configuration.', 'A representative WooCommerce build covering store setup, product and category structure, cart and checkout flow, shipping and tax settings, and a mobile-first storefront designed with Elementor. Replace this entry from the admin dashboard with a specific store when sharing it publicly.', 'WordPress with WooCommerce as the commerce engine, Elementor Pro for storefront templates, and Crocoblock/JetEngine for dynamic product listings and filters. Checkout is kept short, with guest checkout and clear order notifications.', 'Balancing a rich product catalogue with page speed: image sizing, caching and limiting heavy widgets on shop and product pages keep the store responsive on mobile.', '/projects/woocommerce-store.svg', 'https://shoykat-protfolio.vercel.app/', 'https://github.com/shoykat-dev', false, 'published', 4)
on conflict (slug) do update set title = excluded.title, summary = excluded.summary,
  description = excluded.description, architecture_notes = excluded.architecture_notes,
  challenges = excluded.challenges, cover_image_url = excluded.cover_image_url,
  live_url = excluded.live_url, github_url = excluded.github_url,
  featured = excluded.featured, status = excluded.status, sort_order = excluded.sort_order;

insert into public.tags (name, slug) values ('WordPress', 'wordpress') on conflict (slug) do nothing;
insert into public.project_tags (project_id, tag_id)
select p.id, t.id from public.projects p, public.tags t
where p.slug = 'woocommerce-store-build' and t.slug = 'wordpress'
on conflict do nothing;
insert into public.tags (name, slug) values ('WooCommerce', 'woocommerce') on conflict (slug) do nothing;
insert into public.project_tags (project_id, tag_id)
select p.id, t.id from public.projects p, public.tags t
where p.slug = 'woocommerce-store-build' and t.slug = 'woocommerce'
on conflict do nothing;
insert into public.tags (name, slug) values ('Elementor', 'elementor') on conflict (slug) do nothing;
insert into public.project_tags (project_id, tag_id)
select p.id, t.id from public.projects p, public.tags t
where p.slug = 'woocommerce-store-build' and t.slug = 'elementor'
on conflict do nothing;

insert into public.projects (slug, title, summary, description, architecture_notes, challenges, cover_image_url, live_url, github_url, featured, status, sort_order)
values ('elementor-business-website', 'Elementor Business Website', 'Editable case-study entry: a responsive business website built from a Figma design with Elementor Pro.', 'A representative business-website build: Figma design converted into a pixel-faithful, responsive WordPress site with service pages, lead-capture forms, WhatsApp contact entry points and basic on-page SEO. Replace this entry from the admin dashboard with a specific client site when sharing it publicly.', 'WordPress with Elementor Pro theme builder for header, footer and page templates, reusable section templates for consistency, and custom CSS only where the builder cannot reach. Forms route enquiries to email with spam protection.', 'Keeping the design identical across desktop, tablet and mobile breakpoints without duplicating sections, and keeping the builder output light enough for fast loading.', '/projects/elementor-business.svg', 'https://shoykat-protfolio.vercel.app/', 'https://github.com/shoykat-dev', false, 'published', 5)
on conflict (slug) do update set title = excluded.title, summary = excluded.summary,
  description = excluded.description, architecture_notes = excluded.architecture_notes,
  challenges = excluded.challenges, cover_image_url = excluded.cover_image_url,
  live_url = excluded.live_url, github_url = excluded.github_url,
  featured = excluded.featured, status = excluded.status, sort_order = excluded.sort_order;

insert into public.tags (name, slug) values ('WordPress', 'wordpress') on conflict (slug) do nothing;
insert into public.project_tags (project_id, tag_id)
select p.id, t.id from public.projects p, public.tags t
where p.slug = 'elementor-business-website' and t.slug = 'wordpress'
on conflict do nothing;
insert into public.tags (name, slug) values ('Elementor', 'elementor') on conflict (slug) do nothing;
insert into public.project_tags (project_id, tag_id)
select p.id, t.id from public.projects p, public.tags t
where p.slug = 'elementor-business-website' and t.slug = 'elementor'
on conflict do nothing;
insert into public.tags (name, slug) values ('Figma to WordPress', 'figma-to-wordpress') on conflict (slug) do nothing;
insert into public.project_tags (project_id, tag_id)
select p.id, t.id from public.projects p, public.tags t
where p.slug = 'elementor-business-website' and t.slug = 'figma-to-wordpress'
on conflict do nothing;

insert into public.projects (slug, title, summary, description, architecture_notes, challenges, cover_image_url, live_url, github_url, featured, status, sort_order)
values ('wordpress-speed-seo-optimization', 'WordPress Speed & SEO Optimization', 'Editable case-study entry: performance and technical SEO work for an existing WordPress site.', 'A representative optimisation engagement: auditing slow pages, fixing image and script loading, configuring caching, cleaning up plugins, and correcting technical SEO basics such as titles, meta descriptions, sitemap and internal linking. Replace this entry from the admin dashboard with a specific site when sharing it publicly.', 'Work is done in layers — hosting and PHP settings first, then caching and asset optimisation, then image compression and lazy loading, and finally on-page SEO structure — measuring after each layer so changes stay attributable.', 'Speed fixes can break layouts and checkout flows, so every change is tested on key templates, and aggressive optimisation is avoided where it risks functionality.', '/projects/speed-seo.svg', 'https://shoykat-protfolio.vercel.app/', 'https://github.com/shoykat-dev', false, 'published', 6)
on conflict (slug) do update set title = excluded.title, summary = excluded.summary,
  description = excluded.description, architecture_notes = excluded.architecture_notes,
  challenges = excluded.challenges, cover_image_url = excluded.cover_image_url,
  live_url = excluded.live_url, github_url = excluded.github_url,
  featured = excluded.featured, status = excluded.status, sort_order = excluded.sort_order;

insert into public.tags (name, slug) values ('WordPress', 'wordpress') on conflict (slug) do nothing;
insert into public.project_tags (project_id, tag_id)
select p.id, t.id from public.projects p, public.tags t
where p.slug = 'wordpress-speed-seo-optimization' and t.slug = 'wordpress'
on conflict do nothing;
insert into public.tags (name, slug) values ('Speed Optimization', 'speed-optimization') on conflict (slug) do nothing;
insert into public.project_tags (project_id, tag_id)
select p.id, t.id from public.projects p, public.tags t
where p.slug = 'wordpress-speed-seo-optimization' and t.slug = 'speed-optimization'
on conflict do nothing;
insert into public.tags (name, slug) values ('SEO', 'seo') on conflict (slug) do nothing;
insert into public.project_tags (project_id, tag_id)
select p.id, t.id from public.projects p, public.tags t
where p.slug = 'wordpress-speed-seo-optimization' and t.slug = 'seo'
on conflict do nothing;

insert into public.blog_posts (slug, title, excerpt, content_md, cover_image_url, category, tags, status, published_at)
values ('wordpress-speed-checklist', 'A Practical WordPress Speed Checklist', 'The order I follow when a WordPress site feels slow: measure first, then fix hosting, caching, images and scripts layer by layer.', '## Measure before you change anything

Run the page through a speed test and note the largest contentful paint, total page weight and number of requests. Without a baseline you cannot tell which change actually helped.

## Fix in layers

1. **Hosting and PHP** — use a current PHP version and enough memory for WooCommerce or Elementor.
2. **Caching** — enable page caching and object caching where the host supports it.
3. **Images** — resize to the displayed size, compress, and lazy-load below-the-fold images.
4. **Scripts and styles** — remove unused plugins and delay non-critical JavaScript.

## A small helper for image sizes

When building custom templates, always request a sensible image size instead of the original upload:

```php
<?php
// Ask WordPress for a resized version, not the full-size original.
echo wp_get_attachment_image(
    get_post_thumbnail_id(),
    ''large'',
    false,
    [''loading'' => ''lazy'', ''decoding'' => ''async'']
);
```

## Re-measure and stop

After each layer, measure again. Stop when the page is fast enough for real visitors — chasing a perfect score often breaks layouts or checkout flows.', null, 'WordPress', array['wordpress', 'performance', 'seo']::text[], 'published', '2026-11-20T00:00:00.000Z')
on conflict (slug) do update set title = excluded.title, excerpt = excluded.excerpt,
  content_md = excluded.content_md, category = excluded.category, tags = excluded.tags,
  status = excluded.status, published_at = excluded.published_at;

insert into public.blog_posts (slug, title, excerpt, content_md, cover_image_url, category, tags, status, published_at)
values ('figma-to-elementor-workflow', 'My Figma to Elementor Workflow', 'How I turn a Figma design into a responsive Elementor site without duplicating sections for every breakpoint.', '## Start with global styles

Before building pages, I set the site''s fonts, colours and button styles globally in Elementor. Every section then inherits the design system, so a colour change later takes minutes instead of hours.

## Build sections once, adapt with responsive controls

Each section is built for desktop first, then adjusted at tablet and mobile breakpoints using spacing, column widths and typography controls. Duplicating a section per device creates maintenance debt — three copies to update forever.

## Keep the builder output light

- Reuse templates for repeated blocks such as service cards and testimonials.
- Use custom CSS only where the builder cannot express the design.
- Compress images before upload and set explicit dimensions.

## Final checks

I test the header, forms and checkout or contact flow on a real phone width, check tap targets, and confirm the page has one clear heading structure for SEO.', null, 'Web Design', array['elementor', 'figma', 'wordpress']::text[], 'published', '2026-11-28T00:00:00.000Z')
on conflict (slug) do update set title = excluded.title, excerpt = excluded.excerpt,
  content_md = excluded.content_md, category = excluded.category, tags = excluded.tags,
  status = excluded.status, published_at = excluded.published_at;

insert into public.blog_posts (slug, title, excerpt, content_md, cover_image_url, category, tags, status, published_at)
values ('nextjs-supabase-portfolio-notes', 'Notes on Building a Portfolio with Next.js and Supabase', 'What I learned building this database-backed portfolio: Row Level Security, server actions and honest fallbacks.', '## Why a database for a portfolio?

Hardcoded project arrays are fine until you want to edit content without redeploying. With Supabase Postgres behind the site, projects, posts, skills and messages are managed from an admin dashboard.

## Row Level Security is the real gatekeeper

The browser uses a public anon key, so the database itself must decide what is allowed:

```sql
-- Anyone may read published projects; only the admin may change them.
create policy "public read published projects"
  on public.projects for select
  using (status = ''published'');
```

Admin writes additionally check the signed-in user''s email on the server for every mutation. Middleware alone is never the only line of defence.

## Honest fallbacks

If the database is not configured yet, the site renders clearly-labelled seed content for preview, while admin and contact actions report that setup is required instead of pretending to save. That honesty matters more than a fake success message.', null, 'Development', array['nextjs', 'supabase', 'typescript']::text[], 'published', '2026-12-05T00:00:00.000Z')
on conflict (slug) do update set title = excluded.title, excerpt = excluded.excerpt,
  content_md = excluded.content_md, category = excluded.category, tags = excluded.tags,
  status = excluded.status, published_at = excluded.published_at;

insert into public.skills (name, category, proficiency, sort_order)
select 'WordPress', 'CMS', 92, 1
where not exists (select 1 from public.skills where name = 'WordPress');
insert into public.skills (name, category, proficiency, sort_order)
select 'Elementor Pro', 'Page Builder', 90, 2
where not exists (select 1 from public.skills where name = 'Elementor Pro');
insert into public.skills (name, category, proficiency, sort_order)
select 'WooCommerce', 'E-commerce', 85, 3
where not exists (select 1 from public.skills where name = 'WooCommerce');
insert into public.skills (name, category, proficiency, sort_order)
select 'Crocoblock / JetEngine', 'Dynamic Content', 82, 4
where not exists (select 1 from public.skills where name = 'Crocoblock / JetEngine');
insert into public.skills (name, category, proficiency, sort_order)
select 'HTML5 / CSS3', 'Frontend', 88, 5
where not exists (select 1 from public.skills where name = 'HTML5 / CSS3');
insert into public.skills (name, category, proficiency, sort_order)
select 'JavaScript', 'Frontend', 70, 6
where not exists (select 1 from public.skills where name = 'JavaScript');
insert into public.skills (name, category, proficiency, sort_order)
select 'PHP', 'Backend', 65, 7
where not exists (select 1 from public.skills where name = 'PHP');
insert into public.skills (name, category, proficiency, sort_order)
select 'Figma to WordPress', 'Web Design', 86, 8
where not exists (select 1 from public.skills where name = 'Figma to WordPress');
insert into public.skills (name, category, proficiency, sort_order)
select 'Site Speed Optimization', 'Performance', 84, 9
where not exists (select 1 from public.skills where name = 'Site Speed Optimization');
insert into public.skills (name, category, proficiency, sort_order)
select 'SEO & Security', 'Growth', 78, 10
where not exists (select 1 from public.skills where name = 'SEO & Security');
insert into public.skills (name, category, proficiency, sort_order)
select 'Next.js / TypeScript', 'Full-stack', 62, 11
where not exists (select 1 from public.skills where name = 'Next.js / TypeScript');

insert into public.timeline_items (type, title, organization, location, start_date, end_date, is_current, summary, details, sort_order)
select 'experience', 'WordPress Developer', 'Softvence Omega (Betopia Group)', 'Mirpur, Dhaka', '2025-01-01', null, true, 'Building and maintaining WordPress and WooCommerce websites for business clients.', 'Day-to-day work includes Elementor Pro page building, WooCommerce store setup, Crocoblock/JetEngine dynamic listings, Figma-to-WordPress conversion, site speed optimisation, and SEO and security hardening. I also coordinate with designers and clients to ship pages that stay fast and easy to update.', 1
where not exists (select 1 from public.timeline_items where title = 'WordPress Developer' and organization = 'Softvence Omega (Betopia Group)');
insert into public.timeline_items (type, title, organization, location, start_date, end_date, is_current, summary, details, sort_order)
select 'education', 'BSc in Computer Science & Engineering (running)', 'Uttara University', 'Dhaka, Bangladesh', '2024-01-01', null, true, 'Undergraduate CSE studies alongside professional WordPress development work.', 'Coursework and projects cover programming, databases, web technologies and computer systems. This portfolio platform — a database-backed Next.js and Supabase application with a secure admin dashboard — was built as a university project.', 2
where not exists (select 1 from public.timeline_items where title = 'BSc in Computer Science & Engineering (running)' and organization = 'Uttara University');
insert into public.timeline_items (type, title, organization, location, start_date, end_date, is_current, summary, details, sort_order)
select 'education', 'Diploma in Computer Science & Engineering', 'Magura Polytechnic Institute', 'Magura, Bangladesh', '2020-01-01', '2024-12-31', false, 'Four-year diploma in CSE, completed 2020–2024.', 'The diploma built my foundation in programming, web development, databases and computer networks, and led directly into professional WordPress development.', 3
where not exists (select 1 from public.timeline_items where title = 'Diploma in Computer Science & Engineering' and organization = 'Magura Polytechnic Institute');
insert into public.timeline_items (type, title, organization, location, start_date, end_date, is_current, summary, details, sort_order)
select 'education', 'SSC Vocational (General Mechanics)', 'Bangladesh Technical Education Board', 'Bangladesh', '2018-01-01', '2020-12-31', false, 'Secondary School Certificate, vocational stream, completed in 2020.', 'Vocational secondary education in General Mechanics, which started my path into technical studies and later computer science.', 4
where not exists (select 1 from public.timeline_items where title = 'SSC Vocational (General Mechanics)' and organization = 'Bangladesh Technical Education Board');
