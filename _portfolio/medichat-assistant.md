---
title: "MediChat: medical answers from a knowledge base"
excerpt: "A chatbot on Llama-2 7B that looks things up in a medical knowledge base before it answers."
collection: portfolio
name: "MediChat"
art: medichat
kind: llm
order: 7
one_liner: "Medical answers from a knowledge base"
summary: "A chatbot on Llama-2 7B that answers from a medical knowledge base and can trace each answer to a document."
repo: https://github.com/sadhiin/Medical-Chatbot
date: 2024-10-01
tech_stack:
  - "Llama-2"
  - "RAG"
  - "VectorDB"
  - "Python"
  - "FastAPI"
  - "LangChain"
---

MediChat looks things up in a medical knowledge base before it answers. Llama-2 7B, an open model, then writes the answer from what it found.

You can use it in the browser, or call it from another program through a REST API. FastAPI runs both.
