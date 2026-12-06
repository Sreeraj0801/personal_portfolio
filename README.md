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

That's it: the post appears in the Blog list, under "Latest posts" on About, in the sitemap, and gets Older/Newer links. No list to update by hand.

Images go in `public/images/` and are used as `![alt text](/images/photo.jpg)`.

## Change your details

Everything on the About page comes from **`site.config.ts`**: intro, experience, skills, education, links, email and the "Say hello" email. `==highlights==` work there too.

Before going live, set `url` in `site.config.ts` to your real domain.

## Résumé

There is no separate résumé page. The About page prints as a clean one-page résumé (navigation, buttons and blog links are hidden in print), and `npm run resume` saves that as `public/resume.pdf` for the download button. To use your own PDF instead, put it at `public/resume.pdf`.

## Deploy

Push to GitHub and import the repo on Vercel or Netlify (build command `npm run build`, output folder `out`). Or upload the `out/` folder to any static host.

## Marks and notes (in posts and in site.config.ts)

| You write | You get |
|---|---|
| `==important==` | yellow highlighter |
| `!!careful!!` | red pen underline |
| `> [!NOTE]` then `> text` on the next line | a note card held by a paper clip (`[!TIP]` works too) |
