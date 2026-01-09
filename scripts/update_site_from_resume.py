
import os
import subprocess

# --- Data extracted from Resume ---
cv_content = """---
layout: archive
title: "CV"
permalink: /cv/
author_profile: true
redirect_from:
  - /resume
---

{% include base_path %}

Education
======
* **Bachelor of Science in Computer Science & Engineering**
  * American International University-Bangladesh (AIUB)
  * January 2020 - December 2023
  * *Distinction:* Dean’s List Award (August 2023)

Work Experience
======
* **Applied AI Engineer** (Remote)
  * **Askturing.ai** | *June 2025 - Present*
  * Reduced LLM token costs by 40% by designing an intelligent context management and chunking strategy.
  * Developed a vision retrieval system for optimized, cost-efficient information extraction.
  * Transitioned from text-based LLMs to Vision-Language Models (VLMs).
  * Architected and refined a RAG evaluation framework.
  * Implemented an ephemeral file management feature in the Askturing Chat application.
  * Developed multi-step hybrid reasoning workflows.
  * Implemented AI Faithfulness & Fact-Validation pipelines.
  * Implemented an event-driven action trigger system.

* **AI Engineer** (On-site)
  * **TechnyX.ai** | *December 2024 - May 2025*
  * Designed and architected an AI system for image generation and virtual try-on.
  * Configured and optimized NVIDIA Triton Inference Server.
  * Led development of advanced computer vision and multimodal AI solutions.
  * Architected and deployed vision-language models for in-house API development.

* **Freelancer** (Remote)
  * **UpWork** | *October 2024*
  * Developed a state-of-the-art super-resolution model for image up-scaling.
  * Modified the architecture of the "Dual Attention Transformer".
  * Designed a robust architecture that utilizes channel-wise concatenation.

* **Junior AI Developer** (Remote)
  * **CRTVAI** | *April 2024 - September 2024*
  * Designed and implemented system architecture and API endpoints for automated quality control.
  * Fine-tuned speech-to-text models, deploying server-less models.
  * Improved the Voice Activity Detection pipeline.
  * Achieved a 25% reduction in GPT API calling costs.

* **Research Assistant** (On-site)
  * **Computer Vision and Bio-Robotics** | *Sep 2023 - Jan 2024*
  * Contributed to the creation of a research dataset containing 12,000+ labeled images.
  * Reduced research time by 20% by implementing efficient data analysis.

Skills
======
* **Languages**: Python, C++, C#, JavaScript, PHP, SQL
* **Libraries**: Pytorch, TensorFlow, Keras, NumPy, Pandas, Scikit-Learn
* **Frameworks**: FastAPI, LangChain, Flask, Django
* **Tools**: GIT, DVC, MLflow, DagsHub, MySQL, PostgreSQL, ChromaDB, FAISS
* **Platforms**: Linux, Windows, Docker
* **Cloud-Platforms**: AWS, vLLM
* **Soft Skills**: Leadership, Writing, Public Speaking, Time Management

Publications
======
  <ul>{% for post in site.publications reversed %}
    {% include archive-single-cv.html %}
  {% endfor %}</ul>
  
Talks
======
  <ul>{% for post in site.talks reversed %}
    {% include archive-single-talk-cv.html  %}
  {% endfor %}</ul>
  
Teaching
======
  <ul>{% for post in site.teaching reversed %}
    {% include archive-single-cv.html %}
  {% endfor %}</ul>
  
Service and Leadership
======
* **Problem Solving**: Solved 800+ problems in different Online Judges. 
* **12th National Undergraduate Mathematics Olympiad 2021**: Participated (Dhaka North Region).
* **Hacktoberfest-2023**: Contributed to Refactoring and Programming Solutions.
"""

publications_tsv = """pub_date	title	venue	excerpt	citation	url_slug	paper_url	slides_url
2023-01-01	Speech Emotion Recognition using Transfer Learning Approach and Real-Time Evaluation in English and Bengali Language	Pre-Print	Thesis on Speech Emotion Recognition.	Shanjidul Islam Sadhin. (2023). "Speech Emotion Recognition..." <i>Pre-Print</i>.	speech-emotion-recognition	https://www.researchgate.net	
"""

talks_tsv = """title	type	url_slug	venue	date	location	talk_url	description
Importance of data, and need for data in good quality research for computer vision	Talk	importance-of-data	TBD	2024-01-01	TBD		Talk emphasizing the critical role of high-quality data in computer vision research.
"""

projects = [
    {
        "title": "EasyQuery-Conversational Database Query System",
        "date": "2025-08-01",
        "excerpt": "AI-powered conversational interface for querying databases in natural language.",
        "description": "Built an AI-powered conversational interface that enables users to query databases in natural language. The system generates and executes SQL queries dynamically based on user requests, retrieves results from the database, and presents them in a human-readable format. Tech-stack: FastAPI, LangChain, SQLAlchemy, PostgreSQL, LLMs (Openai, Gemini, Anthropic, Groq), Docker."
    },
    {
        "title": "DeepCrawl-Chat Intelligent Web Crawler and RAG System",
        "date": "2025-03-01",
        "excerpt": "Intelligent system for advanced web crawling, information extraction, and RAG.",
        "description": "Developed 'DeepCrawl-Chat,' an intelligent system for advanced web crawling, information extraction, and Retrieval Augmented Generation (RAG). Allows users to crawl websites and interactively query the content using AI language models. Tech-stack: FastAPI, LangChain, FAISS, Docker, Uvicorn, NVIDIA AI, Hugging Face, Groq, SQLAlchemy, Redis."
    },
    {
        "title": "YouTube Video Summarizer",
        "date": "2025-04-01",
        "excerpt": "Application that downloads YouTube videos, transcribes them, and generates summaries using LLMs.",
        "description": "Features include semantic search with FAISS vector database, interactive chat with video content using LangChain memory, and multiple interfaces (web UI, API, CLI). Tech-stack: FastAPI, Streamlit, LangChain, FAISS, SQLAlchemy, Redis, Groq API, Nvidia-inference API."
    },
    {
        "title": "MediChat-Assistant",
        "date": "2024-10-01",
        "excerpt": "Medical chat-bot application using open source LLM Llama-2 7B-chat with RAG.",
        "description": "Developed a medical chat-bot application using open source LLM Llama-2 7B-chat with RAG for accurate source based response, with FastAPI for user-friendly interaction and Restful API’s access. Tech-stack: LLM, RAG, VectorDB, Python, FastAPI, LangChain."
    },
    {
        "title": "SpectraClassify",
        "date": "2023-12-01",
        "excerpt": "Web-based application to train a custom image classification model without writing code.",
        "description": "Published as PyPI Package. Tech-stack: Python, TensorFlow, Flask, GitHub-Action."
    },
    {
        "title": "Kidney Tumors and Stones Classification",
        "date": "2023-11-01",
        "excerpt": "End-to-end deep learning model for classifying kidney tumors and stones from medical images.",
        "description": "With CI/CD pipeline to ensure efficient data management and streamlined workflow. Tech-stack: Python, TensorFlow, DVC, Git, MLOps, DagsHub."
    },
    {
        "title": "Real-Time Emotion Classification from Face Images",
        "date": "2023-06-01",
        "excerpt": "Real-time emotion classification system utilizing a custom deep learning model and Flask API.",
        "description": "Analyzes facial expressions via webcam for high-accuracy emotion classification with a user-friendly web interface. Tech-stack: Python, TensorFlow, OpenCV, Flask, JavaScript, HTML, CSS, Git."
    },
    {
        "title": "Community Platform for AIUB Students - AIG",
        "date": "2023-07-01",
        "excerpt": "ASP.Net application for the AIUB student community platform.",
        "description": "Implemented SOLID principles and 3-tier architecture. Lets users create resumes, post job openings and apply for jobs. Tech-stack: ASP.NET, C#, Entity-Framework."
    },
    {
        "title": "Podcast Web App",
        "date": "2023-01-01",
        "excerpt": "User-friendly podcast web application for managing and enjoying podcasts.",
        "description": "Features include subscription management, playlist creation, and intuitive playback. Tech-stack: PHP, JavaScript, Bootstrap, CSS, HTML, Git."
    },
    {
        "title": "Fashion Recommendation System Using ResNet-50",
        "date": "2022-07-01",
        "excerpt": "End-to-end fashion recommendation system using ResNet-50 for feature extraction.",
        "description": "Takes an apparel image and suggests related products from inventory using KNN for similarity matching. Tech-stack: Python, TensorFlow, Numpy, Scikit-learn, Streamlit, Git, Google-Colab."
    },
    {
        "title": "Chrome Dingo Clone Build with OpenGL",
        "date": "2022-04-01",
        "excerpt": "2D Chrome Dino-like game using OpenGL (freeglut) and C++.",
        "description": "Challenges players in an infinite horizontally scrolling background. Low-level design with OpenGL, implementing game level difficulty controls, text rendering. Tech-stack: C++, OpenGL, Git."
    }
]

# --- Write CV ---
with open("_pages/cv.md", "w") as f:
    f.write(cv_content)
print("Updated _pages/cv.md")

# --- Write TSV files ---
with open("markdown_generator/publications.tsv", "w") as f:
    f.write(publications_tsv)
print("Updated markdown_generator/publications.tsv")

with open("markdown_generator/talks.tsv", "w") as f:
    f.write(talks_tsv)
print("Updated markdown_generator/talks.tsv")

# --- Generate Publications and Talks (Assuming scripts exist and work) ---
# We need to run python3 markdown_generator/publications.py and talks.py
# The scripts assume they are run from the markdown_generator directory? Or root?
# Looking at the codebase, they usually read the TSV from the same dir.
# Let's try running them from root but referencing the file.
# Wait, standard academicpages scripts usually expect to be run inside the markdown_generator folder or have relative paths.
# I'll change directory to markdown_generator to run them, then switch back.

cwd = os.getcwd()
os.chdir("markdown_generator")
try:
    subprocess.run(["python3", "publications.py"], check=True)
    print("Generated publications")
    subprocess.run(["python3", "talks.py"], check=True)
    print("Generated talks")
except Exception as e:
    print(f"Error running generator scripts: {e}")
finally:
    os.chdir(cwd)

# --- Generate Portfolio Items ---
portfolio_dir = "_portfolio"
if not os.path.exists(portfolio_dir):
    os.makedirs(portfolio_dir)

for i, project in enumerate(projects):
    slug = project["title"].lower().replace(" ", "-").replace(":", "").replace("[", "").replace("]", "").replace("--", "-")
    # remove special chars
    slug = "".join([c for c in slug if c.isalnum() or c == "-"])
    
    filename = f"{portfolio_dir}/{slug}.md"
    
    content = f"""---
title: "{project['title']}"
excerpt: "{project['excerpt']}"
collection: portfolio
date: {project['date']}
---

{project['description']}
"""
    with open(filename, "w") as f:
        f.write(content)
    print(f"Created {filename}")

print("Done updating website.")
