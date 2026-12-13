# Sreeraj R — portfolio and blog

A paper-style personal site with two pages: **About** and **Blog**. Next.js exports it as **plain static HTML** into `out/`, so there is no server and no database to run.

## Everyday use

```bash
npm install       # once
npm run dev       # preview at http://localhost:3000 while you write
npm run build     # makes the finished site in out/
npm run resume    # rebuilds public/resume.pdf from the About page
```

## Add a blog post

Create one file in `content/posts/`. The file name becomes the URL:
`content/posts/my-first-post.md` → `/blog/my-first-post/`.

```md
---
title: My first post
date: 2026-12-10
summary: One sentence shown in the list and in link previews.
draft: true        # optional: only visible in `npm run dev`
---

Normal Markdown here: ## headings, lists, `code`, > quotes, links, images.

Wrap the important bit in ==double equals== to give it a marker highlight.
```

Pen marks you can use anywhere in a post, like marking up a printed page:

| Write | You get |
| --- | --- |
| `==text==` | yellow highlighter |
| `!!text!!` | red pen underline |
| `::text::` | wavy blue pencil underline |
| `((text))` | circled in blue pen |
| `%%text%%` | written in red ink |
| `~~text~~` | scribbled out in red (still readable) |
| `**text**` | bold |
| `> [!NOTE]` on a quote | a small handwritten side note in blue pen |

That's it: the post appears in the Blog list, under "Latest posts" on About, in the sitemap, and gets Older/Newer links. No list to update by hand.

Images go in `public/images/` and are used as `![alt text](/images/photo.jpg)`.

## Change your details

Everything on the About page comes from **`site.config.ts`**: intro, experience, skills, education, links, email and the "Say hello" email. `==highlights==` work there too.

Before going live, set `url` in `site.config.ts` to your real domain.

## Résumé

There is no separate résumé page. The About page prints as a clean one-page résumé (navigation, buttons and blog links are hidden in print), and `npm run resume` saves that as `public/resume.pdf` for the download button. To use your own PDF instead, put it at `public/resume.pdf`.

## Deploy (GitHub Pages)

The site is live at **https://sreeraj0801.github.io/personal_portfolio/**.

Every push to `main` rebuilds and publishes it automatically (`.github/workflows/deploy.yml`). Watch a deploy under the repository's **Actions** tab; it takes about a minute.

Because the site lives in the `/personal_portfolio/` sub-folder, links to your own files in posts should start with `/` (for example `/images/photo.jpg`); the base path is added for you.
