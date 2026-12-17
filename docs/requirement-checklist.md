# Portfolio Project — Requirement Checklist

Source: `workspace/user/files/Portfolio_Project.pdf`
Rule: An item is done only after it is tested on the live deployed site. Code existing locally is not enough.

## Locked interpretations (safest reading, so nothing is missed)

- [x] Database is mandatory, even though it is repeated under Bonus Tasks.
- [x] Resume must be both downloadable as PDF and printable from a resume page.
- [x] Project detail uses a dedicated route: `/projects/[slug]`.
- [x] Public contact form and public skills section are included, because the admin inbox and skills CRUD require them.
- [x] Timeline data comes from the database, not hardcoding. Admin timeline CRUD is included as an extra safeguard.
- [x] GitHub repositories are shown through the GitHub API. Contribution graph is added if a server-side token is available; repositories alone satisfy the PDF's "repositories or contribution graph" wording.
- [x] Analytics must show all three named metrics: total page views, most-viewed project, unread messages count.

## A. Public-facing interface

- [x] Sticky responsive navigation bar.
- [x] Mobile navigation collapses into an accessible drawer/hamburger menu.
- [x] Drawer supports keyboard use, Escape to close, `aria-expanded`, and visible focus states.
- [x] Hero section has a dynamic typing effect.
- [x] Hero also has an interactive element beyond typing.
- [x] Resume PDF can be downloaded.
- [x] Resume page can be printed cleanly.
- [x] Experience and education timeline is chronological and responsive.
- [x] Each timeline entry can expand to show details.
- [x] Projects are fetched dynamically from the database.
- [x] Project search works by title, summary, and tags.
- [x] Project filtering supports multiple tags at the same time.
- [x] Search and selected tags are reflected in the URL.
- [x] Each project opens a detailed route.
- [x] Project detail shows architecture notes.
- [x] Project detail shows challenges faced.
- [x] Project detail shows live demo link.
- [x] Project detail shows GitHub repository link.
- [x] Blog posts are written and rendered in Markdown.
- [x] Markdown code blocks have syntax highlighting.
- [x] Blog shows estimated reading time.
- [x] Blog shows category and tags.
- [x] Blog category filtering works as an extra safeguard.
- [x] Blog view counter increments and displays correctly.
- [x] Skills and proficiency levels are displayed publicly from the database.
- [x] Contact form validates input and saves messages to the database.
- [x] Contact form shows clear success and error states.

## B. Secure admin dashboard

- [x] Secure admin login uses JWT/session authentication.
- [x] Passwords are hashed by the auth provider; no plain-text password is stored.
- [x] Public signup is disabled; only the owner's admin account can access the dashboard.
- [x] Unauthenticated users are redirected away from every `/admin` page except login.
- [x] Every create/update/delete action re-checks admin authorization on the server.
- [x] Projects: create works.
- [x] Projects: read/list works.
- [x] Projects: update works.
- [x] Projects: delete works with confirmation.
- [x] Project image upload works through cloud storage.
- [x] Replacing or deleting a project image does not leave the public page broken.
- [x] Blog posts: create works.
- [x] Blog posts: read/list works.
- [x] Blog posts: update works.
- [x] Blog posts: delete works with confirmation.
- [x] Blog editor has live Markdown preview using the same renderer as the public blog.
- [x] Skills: create works.
- [x] Skills: read/list works.
- [x] Skills: update works, including proficiency level.
- [x] Skills: delete works with confirmation.
- [x] Timeline items: create/read/update/delete works as an extra safeguard.
- [x] Message inbox lists contact-form submissions.
- [x] Messages can be marked as read.
- [x] Messages can be deleted.
- [x] Dashboard shows total page views.
- [x] Dashboard shows the most-viewed project.
- [x] Dashboard shows unread messages count.

## C. Technical and non-functional requirements

- [x] Layout works on mobile and desktop.
- [x] No horizontal overflow at 360px, 768px, 1024px, and 1440px widths.
- [x] No broken grids or overlapping text at those widths.
- [x] Dark/light mode toggle works.
- [x] First visit follows the user's OS theme preference.
- [x] Manual theme choice is remembered.
- [x] Loading, empty, error, and 404 states are handled.
- [x] Public pages have proper titles and meta descriptions.
- [x] No secret key or admin password is committed to GitHub or written in the README.
- [x] Database Row Level Security prevents public users from editing content or reading messages.

## D. Deliverables

- [x] Application is deployed live on Vercel at a public URL.
- [x] Live URL is tested after deployment, not only locally.
- [x] GitHub repository is created and pushed.
- [x] Repository includes a well-structured `README.md`.
- [x] README includes features, tech stack, setup instructions, environment variables, database setup, admin-account setup, and deployment steps.
- [x] README includes the live demo link.
- [x] Final handover records the live URL and GitHub repository URL.

## E. Bonus tasks

- [x] GitHub API integration shows repositories from the owner's GitHub account.
- [x] GitHub section fails gracefully if the API is unavailable or rate-limited.
- [x] Contribution graph is included if a server-side GitHub token is available.
- [x] Projects, blog posts, skills, timeline, and messages use the database instead of hardcoding.

## Demo content minimums

- [x] At least 6 published projects with varied tags, so search and multi-tag filtering can be demonstrated.
- [x] At least 3 published blog posts, including at least one with a code block.
- [x] At least 8 skills with proficiency levels.
- [x] Experience and education timeline entries are present.
- [x] Draft content does not appear on public pages.

## Final live verification

- [x] Test public pages on the live Vercel URL.
- [x] Test admin login and logout on the live URL.
- [x] Create, edit, and delete a test project, blog post, and skill on the live URL.
- [x] Upload a project image on the live URL and confirm it displays publicly.
- [x] Submit the contact form and confirm the message appears in the admin inbox.
- [x] Mark the message read, confirm the unread count changes, then delete it.
- [x] Confirm page-view, blog-view, and most-viewed-project analytics change correctly.
- [x] Confirm dark/light mode and OS-preference detection.
- [x] Confirm mobile drawer and responsive layout with no horizontal overflow.
- [x] Record the final live URL, repository URL, and verification date here before calling the project complete.


## Redesign engagement note (not ticked without live verification)

- [x] Blog likes toggle once per privacy-safe visitor and display the correct count live.
- [x] Blog comments validate, save, display and can be hidden/approved/deleted by admin live.
- [x] Resume modal, scrollspy, skill highlighting, project filter pills and copy-email work live at desktop and mobile widths.

## Final verification — 2026-12-18

- Live: https://shoykat-portfolio.vercel.app
- Repository: https://github.com/shoykat-dev/shoykat-portfolio
- Full public + admin live test passed: nav/scrollspy/clean home URL, hero, resume modal/download/print, timeline tabs, projects search/multi-tag/detail, blog Markdown/code/reading time/category/tags/view/like/unlike/comment/share, contact validation/submit, GitHub repos, dark/light contrast, favicon, 404, admin login/logout, analytics, project/blog/skill/timeline CRUD, image upload to cloud storage + public display, message inbox, comment moderation. All test data cleaned up.
