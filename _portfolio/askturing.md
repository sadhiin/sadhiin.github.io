---
title: "AskTuring: audit answers with the source line attached"
excerpt: "An audit question-and-answer platform used by more than 100 financial auditors. Every answer links to the exact place it came from."
collection: portfolio
name: "AskTuring"
art: askturing
kind: llm
order: 1
home: lead
dark: true
one_liner: "Answers for financial auditors, with the source line attached"
summary: "Auditors ask questions about long financial documents. I led the team that built the answering system, and more than 100 auditors use it."
role: "Applied AI Engineer L2, team lead"
when: "June 2025 to March 2026"
date: 2026-03-01
tech_stack:
  - "LangGraph"
  - "vision-language models"
  - "Dramatiq"
  - "Redis"
results:
  - label: "Citations that point to the right place"
    value: "62% to 88%"
  - label: "Tokens for one question"
    value: "208k to 104.5k"
  - label: "Question jobs running at once"
    value: "300+"
steps:
  - title: "Read the page"
    until: 0.36
    text: "Vision-language models read each page as it looks, instead of plain OCR text."
  - title: "Find the line"
    until: 0.5
    text: "Ranking is aware of the question, and context is pruned before it reaches the model."
  - title: "Show the source"
    until: 1
    text: "The answer keeps a link to the exact place it came from."
changes:
  - label: "Citations that point to the right place"
    before: "62%"
    before_width: 62
    after: "88%"
    after_width: 88
  - label: "Tokens for one question"
    before: "208k"
    before_width: 100
    after: "104.5k"
    after_width: 50.2
---

## Keeping it running

Each customer’s jobs run in their own lane on a queue built with Dramatiq and Redis, so no one waits behind someone else’s batch.

## Knowing when it breaks

I designed the evaluation that keeps measuring retrieval precision and answer quality, and a review step where people approve answers and comment line by line.
