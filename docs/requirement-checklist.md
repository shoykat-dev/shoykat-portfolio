# Portfolio Project — Requirement Checklist

Source: `workspace/user/files/Portfolio_Project.pdf`
Rule: An item is done only after it is tested on the live deployed site. Code existing locally is not enough.

## Locked interpretations (safest reading, so nothing is missed)

- [ ] Database is mandatory, even though it is repeated under Bonus Tasks.
- [ ] Resume must be both downloadable as PDF and printable from a resume page.
- [ ] Project detail uses a dedicated route: `/projects/[slug]`.
- [ ] Public contact form and public skills section are included, because the admin inbox and skills CRUD require them.
- [ ] Timeline data comes from the database, not hardcoding. Admin timeline CRUD is included as an extra safeguard.
- [ ] GitHub repositories are shown through the GitHub API. Contribution graph is added if a server-side token is available; repositories alone satisfy the PDF's "repositories or contribution graph" wording.
- [ ] Analytics must show all three named metrics: total page views, most-viewed project, unread messages count.

## A. Public-facing interface

- [ ] Sticky responsive navigation bar.
- [ ] Mobile navigation collapses into an accessible drawer/hamburger menu.
- [ ] Drawer supports keyboard use, Escape to close, `aria-expanded`, and visible focus states.
- [ ] Hero section has a dynamic typing effect.
- [ ] Hero also has an interactive element beyond typing.
- [ ] Resume PDF can be downloaded.
- [ ] Resume page can be printed cleanly.
- [ ] Experience and education timeline is chronological and responsive.
- [ ] Each timeline entry can expand to show details.
- [ ] Projects are fetched dynamically from the database.
- [ ] Project search works by title, summary, and tags.
- [ ] Project filtering supports multiple tags at the same time.
- [ ] Search and selected tags are reflected in the URL.
- [ ] Each project opens a detailed route.
- [ ] Project detail shows architecture notes.
- [ ] Project detail shows challenges faced.
- [ ] Project detail shows live demo link.
- [ ] Project detail shows GitHub repository link.
- [ ] Blog posts are written and rendered in Markdown.
- [ ] Markdown code blocks have syntax highlighting.
- [ ] Blog shows estimated reading time.
- [ ] Blog shows category and tags.
- [ ] Blog category filtering works as an extra safeguard.
- [ ] Blog view counter increments and displays correctly.
- [ ] Skills and proficiency levels are displayed publicly from the database.
- [ ] Contact form validates input and saves messages to the database.
- [ ] Contact form shows clear success and error states.

## B. Secure admin dashboard

- [ ] Secure admin login uses JWT/session authentication.
- [ ] Passwords are hashed by the auth provider; no plain-text password is stored.
- [ ] Public signup is disabled; only the owner's admin account can access the dashboard.
- [ ] Unauthenticated users are redirected away from every `/admin` page except login.
- [ ] Every create/update/delete action re-checks admin authorization on the server.
- [ ] Projects: create works.
- [ ] Projects: read/list works.
- [ ] Projects: update works.
- [ ] Projects: delete works with confirmation.
- [ ] Project image upload works through cloud storage.
- [ ] Replacing or deleting a project image does not leave the public page broken.
- [ ] Blog posts: create works.
- [ ] Blog posts: read/list works.
- [ ] Blog posts: update works.
- [ ] Blog posts: delete works with confirmation.
- [ ] Blog editor has live Markdown preview using the same renderer as the public blog.
- [ ] Skills: create works.
- [ ] Skills: read/list works.
- [ ] Skills: update works, including proficiency level.
- [ ] Skills: delete works with confirmation.
- [ ] Timeline items: create/read/update/delete works as an extra safeguard.
- [ ] Message inbox lists contact-form submissions.
- [ ] Messages can be marked as read.
- [ ] Messages can be deleted.
- [ ] Dashboard shows total page views.
- [ ] Dashboard shows the most-viewed project.
- [ ] Dashboard shows unread messages count.

## C. Technical and non-functional requirements

- [ ] Layout works on mobile and desktop.
- [ ] No horizontal overflow at 360px, 768px, 1024px, and 1440px widths.
- [ ] No broken grids or overlapping text at those widths.
- [ ] Dark/light mode toggle works.
- [ ] First visit follows the user's OS theme preference.
- [ ] Manual theme choice is remembered.
- [ ] Loading, empty, error, and 404 states are handled.
- [ ] Public pages have proper titles and meta descriptions.
- [ ] No secret key or admin password is committed to GitHub or written in the README.
- [ ] Database Row Level Security prevents public users from editing content or reading messages.

## D. Deliverables

- [ ] Application is deployed live on Vercel at a public URL.
- [ ] Live URL is tested after deployment, not only locally.
- [ ] GitHub repository is created and pushed.
- [ ] Repository includes a well-structured `README.md`.
- [ ] README includes features, tech stack, setup instructions, environment variables, database setup, admin-account setup, and deployment steps.
- [ ] README includes the live demo link.
- [ ] Final handover records the live URL and GitHub repository URL.

## E. Bonus tasks

- [ ] GitHub API integration shows repositories from the owner's GitHub account.
- [ ] GitHub section fails gracefully if the API is unavailable or rate-limited.
- [ ] Contribution graph is included if a server-side GitHub token is available.
- [ ] Projects, blog posts, skills, timeline, and messages use the database instead of hardcoding.

## Demo content minimums

- [ ] At least 6 published projects with varied tags, so search and multi-tag filtering can be demonstrated.
- [ ] At least 3 published blog posts, including at least one with a code block.
- [ ] At least 8 skills with proficiency levels.
- [ ] Experience and education timeline entries are present.
- [ ] Draft content does not appear on public pages.

## Final live verification

- [ ] Test public pages on the live Vercel URL.
- [ ] Test admin login and logout on the live URL.
- [ ] Create, edit, and delete a test project, blog post, and skill on the live URL.
- [ ] Upload a project image on the live URL and confirm it displays publicly.
- [ ] Submit the contact form and confirm the message appears in the admin inbox.
- [ ] Mark the message read, confirm the unread count changes, then delete it.
- [ ] Confirm page-view, blog-view, and most-viewed-project analytics change correctly.
- [ ] Confirm dark/light mode and OS-preference detection.
- [ ] Confirm mobile drawer and responsive layout with no horizontal overflow.
- [ ] Record the final live URL, repository URL, and verification date here before calling the project complete.


## Redesign engagement note (not ticked without live verification)

- [ ] Blog likes toggle once per privacy-safe visitor and display the correct count live.
- [ ] Blog comments validate, save, display and can be hidden/approved/deleted by admin live.
- [ ] Resume modal, scrollspy, skill highlighting, project filter pills and copy-email work live at desktop and mobile widths.
