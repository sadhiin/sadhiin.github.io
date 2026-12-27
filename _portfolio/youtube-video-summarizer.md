---
title: "YouTube summarizer: search inside a video"
excerpt: "It downloads a video, writes down what was said, sums it up and lets you ask questions about it."
collection: portfolio
name: "YouTube summarizer"
art: youtube
kind: llm
order: 6
one_liner: "Search inside a video"
summary: "It downloads and transcribes a video, writes a summary, and lets you search or chat with what was said."
repo: https://github.com/sadhiin/youtube-video-summarizer
date: 2025-04-01
tech_stack:
  - "FastAPI"
  - "Streamlit"
  - "LangChain"
  - "FAISS"
  - "SQLAlchemy"
  - "Redis"
  - "Groq API"
  - "NVIDIA Inference API"
---

You give it a YouTube video. It downloads the video, turns the speech into text and writes a short summary.

After that you can search by meaning, with FAISS, or ask questions in a chat built with LangChain. I made three ways to use it: a web page, a REST API and a command line tool.
