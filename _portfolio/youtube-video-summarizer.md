---
title: "Intelligent YouTube Video Summarizer and QA System"
excerpt: "Built a multi-interface application to download, transcribe, and summarize YouTube videos, enabling semantic search and conversational Q&A on video content."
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

Developed a comprehensive application that processes YouTube videos to make their content searchable and conversational. The system automates the downloading of videos, transcribes the audio, and uses LLMs to generate concise summaries. Key features include a semantic search capability powered by a FAISS vector database and an interactive chat interface for asking questions directly about the video's content, facilitated by LangChain. The system is accessible via a web UI, a RESTful API, and a command-line interface.
