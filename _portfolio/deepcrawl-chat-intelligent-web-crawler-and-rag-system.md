---
title: "DeepCrawl-Chat: crawl a website, then talk to it"
excerpt: "It crawls the websites you choose, builds a knowledge base from them and answers questions from it."
collection: portfolio
name: "DeepCrawl-Chat"
art: deepcrawl
kind: llm
order: 5
home: tile
one_liner: "Crawl a website, then talk to it"
summary: "It crawls the sites you choose, builds a knowledge base from them and answers questions from it."
repo: https://github.com/sadhiin/DeepCrawl-Chat
date: 2025-03-01
tech_stack:
  - "FastAPI"
  - "LangChain"
  - "FAISS"
  - "Docker"
  - "Uvicorn"
  - "NVIDIA AI"
  - "Hugging Face"
  - "Groq"
  - "SQLAlchemy"
  - "Redis"
---

You give it a website. It crawls the pages, takes out the text and stores it in a form it can search. Then you ask questions in plain language, and it finds the parts that fit before a language model answers.

There were two jobs here: a crawler that can handle more pages as you add sites, and a way to give the model the right pages for each question.
