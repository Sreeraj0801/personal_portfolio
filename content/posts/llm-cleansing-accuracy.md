---
title: Raising LLM data-cleansing accuracy from 30% to above 70%
date: 2026-12-06
summary: What changed in the prompts and the data context, and why the model was rarely the problem.
---

I built a service that cleans product records with an LLM. It reads each record from a Kafka topic, cleans it, then decides whether it is a ==new product or a duplicate== of one we already have.

At first, only 30% of results reached the 85% confidence level and were correct. That is not good enough for master data, where !!one wrong merge spreads into every system!! that reads it.

Two changes did most of the work.

## A narrower job for the model

The first prompt asked the model to do everything at once: fix the name, fill missing fields, guess the category and decide on duplicates. It did all of them a little badly.

I rewrote the prompt so the model had ==one clear job and explicit rules== for it. What counts as a duplicate, which fields matter most, and what to do when it is unsure. Rules the model can follow beat instructions it has to interpret.

## More context about the data

The second change was to give the model more context. A record on its own says very little. The same record next to similar products we already know about says a lot.

So before each call I look up close matches and pass them in with the record. The model can then ==judge a record against what is already known==, instead of guessing in the dark.

## The result

After both changes, accuracy at that confidence level rose above 70%.

> The model was rarely the problem. The input I gave it was.

> [!TIP]
> If your LLM results are poor, look at the prompt and the context **before** you reach for a bigger model.
