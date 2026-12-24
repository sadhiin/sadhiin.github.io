---
title: "Corrective RAG: checks what it found before it answers"
excerpt: "A RAG system that judges its own search results first, and searches the web when they aren’t enough."
collection: portfolio
name: "Corrective RAG"
art: crag
kind: llm
order: 3
home: lead
one_liner: "Checks what it found before it answers"
summary: "Most RAG systems answer even when the search came back with the wrong pages. This one checks first, and searches the web if it needs to."
note: "The extra search only runs when it’s needed"
role: "Personal project"
when: "December 2025"
date: 2025-12-15
repo: https://github.com/sadhiin/cRag-application
writeup: /posts/2025/12/corrective-rag/
tech_stack:
  - "Vector search"
  - "LLM as judge"
  - "Web search"
steps:
  - title: "Search"
    until: 0.2
    text: "It pulls the closest pages from its own documents."
  - title: "Judge"
    until: 0.58
    text: "A second model decides whether those pages are relevant, and whether they’re enough."
  - title: "Correct"
    until: 1
    text: "If they aren’t, it searches the web and answers from what it finds there."
---

## An example

I asked it about agentic architecture when its only document was the Transformer paper. It saw that the paper wasn’t enough, searched the web, and answered from that.

## What it costs

The extra search only runs when it’s needed, so easy questions stay cheap.
