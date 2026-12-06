---
title: Keeping LLM requests under 7 seconds with caching
date: 2026-12-04
summary: Why caching mattered for a pipeline fed by Kafka, and the side benefit I didn't expect.
---

A pipeline that calls an LLM for every record gets slow quickly. Records arrive continuously from Kafka, and ==many of them repeat the same work==: the same supplier, the same product sent twice, the same lookups.

## What I cached

I added caching so repeated lookups did not need a new model call. The idea is simple:

```js
const key = hash(normalise(record));
const hit = await cache.get(key);
if (hit) return hit;

const result = await cleanWithLLM(record);
await cache.set(key, result);
return result;
```

The important part is `normalise`. Two records that differ only in spacing or letter case should land on the same key, or the cache misses work it has already done.

With this in place, the ==average response time stayed under 7 seconds per request==.

## The side benefit

Caching also made tuning easier. While I changed prompts, the same input gave the same answer, so I could compare one prompt with another without noise from the model.

> [!NOTE]
> When you change the prompt, **clear the cache**. Otherwise you are testing !!yesterday's prompt!!.
