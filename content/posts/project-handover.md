---
title: What I check before handing over a web project
date: 2026-12-01
summary: Lessons from taking projects from first commit to handover, as the only developer.
---

Early in my career I delivered web projects on my own, from development through deployment and handover. Those projects are still running, and I think the handover is a big part of why.

Before I hand a project over, I go through a short list.

## Write down the boring parts

- **How to deploy.** Every step, in order, including the ones that feel obvious.
- **Where configuration lives.** Environment variables, secrets, which service holds what.
- **What breaks most often.** And what to do when it does.

None of this is interesting to write. All of it is ==what the next person needs on their worst day==.

## Do one release together

!!Documents miss things.!! So I walk the new owner through one full release, and they drive while I watch. Every question they ask is a gap in the notes, and I fix it on the spot.

## When it is done

> A handover is done when someone else can ship a change without me.

Not when the code is finished, and not when the document is written. ==When someone else can ship==.
