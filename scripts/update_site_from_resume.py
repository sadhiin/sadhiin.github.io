"""Regenerate the resume-derived parts of the site: _pages/cv.md, the
publications/talks TSVs, and the _portfolio collection.

Run from the repo root:

    python3 scripts/update_site_from_resume.py

Two properties this script is deliberately built to have, because it had
neither before and both cost the site real regressions:

1. **It never clobbers the CV page's template.** The front matter of
   _pages/cv.md — layout, permalink, `archive_variant`, redirects — belongs to
   the site design, not to the resume. If the file already exists, its front
   matter is preserved verbatim and only the resume-derived body is rewritten.
   `CV_FRONT_MATTER` below is used only to create the file from scratch.
2. **It round-trips every front-matter field the templates read.** The portfolio
   writer emits `featured` and `tech_stack`, which /portfolio/ and the homepage
   both depend on. Emitting a subset silently deleted them on the next run.
"""

import os
import re
import subprocess
from datetime import date

# --- CV -------------------------------------------------------------------

# Only used when _pages/cv.md does not exist. An existing file keeps its own
# front matter; see write_cv().
CV_FRONT_MATTER = """---
layout: archive
title: "CV – Shanjidul Islam Sadhin"
excerpt: "Curriculum vitae of Shanjidul Islam Sadhin – AI Engineer with experience in LLMs, computer vision, RAG systems, and scalable ML infrastructure."
permalink: /cv/
author_profile: true
archive_variant: cv
last_modified_at: {today}
redirect_from:
  - /resume
---
"""

# Section headings are `##`. They used to be Setext `======` underlines, which
# markdown reads as H1 — the page rendered eight of them and competed with its
# own title. Keep them as `##` here or the next run undoes the fix.
#
# Raw string: the `\|` separators on the employer lines are markdown escapes,
# not Python ones. Unescaped, kramdown reads the pipe as a GFM table delimiter
# and wraps every "Employer | dates" line in a one-row <table>.
CV_BODY = r"""
{% include base_path %}

{% comment %}
  Section headings are `##`, not the Setext `======` underlines this file used
  to carry. Setext underlines are markdown for H1, so every section competed
  with the page title and /cv/ rendered eight `<h1>`s — bad for the SEO title
  signal and for the screen-reader outline. scripts/update_site_from_resume.py
  regenerates this file and carries the same change.

  The PDF button below renders only when files/cv.pdf actually exists. /cv-json/
  used to link to it unconditionally and the file has never been in the repo, so
  that button was a guaranteed 404 (docs/09-migration-tracker.md). Drop the PDF
  into files/ and the button appears on its own.
{% endcomment %}
{% assign cv_pdf = site.static_files | where: "path", "/files/cv.pdf" | first %}
{% if cv_pdf %}
<div class="e-actions e-cv-actions">
  <a class="e-btn e-btn--accent" href="{{ base_path }}/files/cv.pdf">Download PDF</a>
</div>
{% endif %}

## Education

* **Bachelor of Science in Computer Science & Engineering**
  * American International University-Bangladesh (AIUB)
  * January 2020 - December 2023
  * *Distinction:* Dean’s List Award (August 2023)

## Work Experience

* **Mid-AI Engineer** (On-site)
  * **Inument.com** \| *April 2026 - Present*
  * Engineered source-grounded LLM reasoning and evaluation, tying every candidate score to supporting evidence from interview transcripts.
  * Architected organization-level rubric and criteria configuration, raising evaluation transparency by 40%.
  * Owned self-serve organization onboarding end to end, replacing manual provisioning and increasing sign-ups by 70%.
  * Hardened onboarding against abuse with duplicate-account detection and 30-minute TTL verification tokens.
  * Built a self-serve Stripe billing system covering subscription tiers, one-time top-ups, and automated credit provisioning.
  * Integrated AppSumo marketplace distribution via webhook-driven provisioning and plan-tiered credit allocation.
  * Delivered GDPR and NYC Local Law 144 compliance for AI-driven hiring evaluation.

* **Applied AI Engineer L2** (Remote)
  * **Askturing.ai** \| *June 2025 - March 2026*
  * Led a cross-functional team delivering an automation-driven audit Q&A platform for 100+ active financial auditors.
  * Cut LLM token consumption by about 50% — 208k to 104.5k per query — through adaptive chunking, dynamic context pruning, and query-aware retrieval ranking.
  * Migrated retrieval from OCR to Vision-Language Models with layout-aware embeddings, lifting citation-level accuracy from 62% to 88%.
  * Architected a tenant-isolated batch execution system on Dramatiq and Redis, running 300+ concurrent question jobs without starvation.
  * Built multi-agent retrieval orchestration in LangGraph with parallel RAG pipelines, semantic routing, and web-search fallback.
  * Engineered an event-driven automation framework over uploads, schedules, and email ingestion, raising onboarding completion by 30%.
  * Designed an approval and review system with authenticated multi-line comments and secure per-participant links.
  * Designed a continuous RAG evaluation and benchmarking framework measuring retrieval precision and answer quality.

* **AI Engineer** (On-site)
  * **TechnyX.ai** \| *December 2024 - May 2025*
  * Designed and architected an AI system for image generation and virtual try-on.
  * Configured and optimized NVIDIA Triton Inference Server.
  * Led development of advanced computer vision and multimodal AI solutions.
  * Architected and deployed vision-language models for in-house API development.

* **Freelancer** (Remote)
  * **UpWork** \| *October 2024*
  * Developed a state-of-the-art super-resolution model for image up-scaling.
  * Modified the architecture of the "Dual Attention Transformer".
  * Designed a robust architecture that utilizes channel-wise concatenation.

* **Junior AI Developer** (Remote)
  * **CRTVAI** \| *April 2024 - September 2024*
  * Designed and implemented system architecture and API endpoints for automated quality control.
  * Fine-tuned speech-to-text models, deploying server-less models.
  * Improved the Voice Activity Detection pipeline.
  * Achieved a 25% reduction in GPT API calling costs.

* **Research Assistant** (On-site)
  * **Computer Vision and Bio-Robotics** \| *Sep 2023 - Jan 2024*
  * Contributed to the creation of a research dataset containing 12,000+ labeled images.
  * Reduced research time by 20% by implementing efficient data analysis.

## Skills

* **Languages**: Python, C++, C#, JavaScript, PHP, SQL
* **Libraries**: Pytorch, TensorFlow, Keras, NumPy, Pandas, Scikit-Learn, OpenCV, YOLO
* **Frameworks**: FastAPI, LangChain, Flask, Django
* **Tools**: GIT, DVC, MLflow, DagsHub, MySQL, PostgreSQL, ChromaDB, FAISS
* **Platforms**: Linux, Windows, Docker
* **Cloud-Platforms**: AWS, vLLM
* **Soft Skills**: Leadership, Writing, Public Speaking, Time Management

{% comment %}
  Each collection section is skipped entirely when its collection is empty, so
  the CV never prints a heading over nothing.
{% endcomment %}

{% if site.publications.size > 0 %}
## Publications

<ul class="e-cv-list">{% for post in site.publications reversed %}{% include archive-single-cv.html %}{% endfor %}</ul>
{% endif %}

{% if site.talks.size > 0 %}
## Talks

<ul class="e-cv-list">{% for post in site.talks reversed %}{% include archive-single-talk-cv.html %}{% endfor %}</ul>
{% endif %}

{% if site.teaching.size > 0 %}
## Teaching

<ul class="e-cv-list">{% for post in site.teaching reversed %}{% include archive-single-cv.html %}{% endfor %}</ul>
{% endif %}

## Service and Leadership

* **Problem Solving**: Solved 800+ problems in different Online Judges.
* **12th National Undergraduate Mathematics Olympiad 2021**: Participated (Dhaka North Region).
* **Hacktoberfest-2023**: Contributed to Refactoring and Programming Solutions.
"""

# --- Generator inputs -----------------------------------------------------

# `category` must be one of the keys under `publication_category` in
# _config.yml (books / manuscripts / conferences). /publications/ groups by it;
# an entry whose category matches nothing lands in an "Other" band.
publications_tsv = """pub_date\ttitle\tvenue\texcerpt\tcitation\turl_slug\tpaper_url\tslides_url\tcategory
2023-01-01\tSpeech Emotion Recognition using Transfer Learning Approach and Real-Time Evaluation in English and Bengali Language\tPre-Print\tThesis on Speech Emotion Recognition.\tShanjidul Islam Sadhin. (2023). "Speech Emotion Recognition..." <i>Pre-Print</i>.\tspeech-emotion-recognition\thttps://www.researchgate.net\t\tmanuscripts
"""

talks_tsv = """title\ttype\turl_slug\tvenue\tdate\tlocation\ttalk_url\tdescription
Importance of data, and need for data in good quality research for computer vision\tTalk\timportance-of-data\tTBD\t2024-01-01\tTBD\t\tTalk emphasizing the critical role of high-quality data in computer vision research.
"""

# `featured` drives the homepage's Selected Work section and the top band of
# /portfolio/. `tech_stack` renders as chips on both; it used to be a
# `**Tech Stack:** …` sentence at the end of `description`.
projects = [
    {
        "title": "EasyQuery: A Conversational Database Query System",
        "date": "2025-08-01",
        "featured": True,
        "excerpt": "Designed and implemented an AI-powered conversational interface to enable natural language querying of SQL databases, abstracting away the complexity of SQL.",
        "tech_stack": ["FastAPI", "LangChain", "SQLAlchemy", "PostgreSQL", "LLMs (OpenAI, Gemini, Anthropic, Groq)", "Docker"],
        "description": "Developed 'EasyQuery,' an AI-powered conversational interface that allows non-technical users to query structured databases using natural language. The system translates user requests into precise SQL queries, executes them dynamically, and presents the retrieved results in a human-readable format. This project focused on robust prompt engineering and system design to handle a wide range of conversational inputs and ensure accurate SQL generation.",
    },
    {
        "title": "Intelligent YouTube Video Summarizer and QA System",
        "date": "2025-04-01",
        "featured": False,
        "excerpt": "Built a multi-interface application to download, transcribe, and summarize YouTube videos, enabling semantic search and conversational Q&A on video content.",
        "tech_stack": ["FastAPI", "Streamlit", "LangChain", "FAISS", "SQLAlchemy", "Redis", "Groq API", "NVIDIA Inference API"],
        "description": "Developed a comprehensive application that processes YouTube videos to make their content searchable and conversational. The system automates the downloading of videos, transcribes the audio, and uses LLMs to generate concise summaries. Key features include a semantic search capability powered by a FAISS vector database and an interactive chat interface for asking questions directly about the video's content, facilitated by LangChain. The system is accessible via a web UI, a RESTful API, and a command-line interface.",
    },
    {
        "title": "DeepCrawl-Chat: An Intelligent Web Crawler and RAG System",
        "date": "2025-03-01",
        "featured": True,
        "excerpt": "Architected and built an intelligent system for advanced web crawling, information extraction, and Retrieval-Augmented Generation (RAG) to enable conversational querying of web content.",
        "tech_stack": ["FastAPI", "LangChain", "FAISS", "Docker", "Uvicorn", "NVIDIA AI", "Hugging Face", "Groq", "SQLAlchemy", "Redis"],
        "description": "Engineered 'DeepCrawl-Chat,' a comprehensive system for advanced web crawling and conversational search. The system allows users to crawl specified websites, extracts and processes the content, and builds a queryable knowledge base. Users can then interactively query the crawled content using natural language through a RAG pipeline. This project involved designing a scalable crawling architecture and integrating it with modern LLMs for accurate, context-aware responses.",
    },
    {
        "title": "MediChat: A RAG-Powered Medical Chatbot",
        "date": "2024-10-01",
        "featured": True,
        "excerpt": "Developed a specialized medical chatbot using Llama-2 and a RAG pipeline to provide accurate, source-based responses to medical queries.",
        "tech_stack": ["Llama-2", "RAG", "VectorDB", "Python", "FastAPI", "LangChain"],
        "description": "Built 'MediChat,' a medical chatbot designed for reliable and context-aware interactions. The system leverages the open-source Llama-2 7B model, augmented with a RAG pipeline to ground its responses in a trusted medical knowledge base. This ensures that all answers are accurate and traceable to a source document. The application is served via a FastAPI backend, providing a user-friendly interface and a RESTful API for integration.",
    },
    {
        "title": "SpectraClassify: No-Code Custom Image Classification",
        "date": "2023-12-01",
        "featured": False,
        "excerpt": "Created and published a web-based application and PyPI package that allows users to train custom image classification models without writing any code.",
        "tech_stack": ["Python", "TensorFlow", "Flask", "GitHub Actions"],
        "description": "Developed 'SpectraClassify,' a user-friendly, web-based application for training custom image classification models. The tool abstracts the underlying deep learning complexity, enabling users to upload their image datasets and train a model through a simple interface. The project was also packaged and published to PyPI, making it accessible as a reusable library. The backend is powered by a Flask server that handles the TensorFlow training pipeline, with GitHub Actions used for CI/CD.",
    },
    {
        "title": "Kidney Tumor & Stone Classification with MLOps",
        "date": "2023-11-01",
        "featured": False,
        "excerpt": "Developed an end-to-end deep learning pipeline for classifying kidney tumors and stones from medical images, with a focus on MLOps best practices.",
        "tech_stack": ["Python", "TensorFlow", "DVC", "Git", "MLOps", "DagsHub"],
        "description": "Built and productionized an end-to-end deep learning model to classify kidney abnormalities (tumors and stones) from medical imaging data. This project emphasized a robust MLOps workflow, incorporating a full CI/CD pipeline for automated training and deployment. DVC was used for data versioning to ensure reproducibility and streamlined data management.",
    },
    {
        "title": "AIG: A Community & Career Platform for AIUB Students",
        "date": "2023-07-01",
        "featured": False,
        "excerpt": "Engineered a full-stack web application using ASP.NET to serve the AIUB student community with features for resume building, job searching, and networking.",
        "tech_stack": ["ASP.NET", "C#", "Entity Framework"],
        "description": "Developed 'AIG,' a community platform for students at AIUB. The application was architected using a 3-tier structure and followed SOLID principles for maintainability and scalability. Key features include a resume builder, a job board for posting and applying to opportunities, and community networking tools. This project demonstrates foundational software engineering skills in the .NET ecosystem.",
    },
    {
        "title": "Real-Time Emotion Classification from Facial Expressions",
        "date": "2023-06-01",
        "featured": False,
        "excerpt": "Built a real-time emotion classification system by training a custom deep learning model and serving it via a Flask API and web interface.",
        "tech_stack": ["Python", "TensorFlow", "OpenCV", "Flask", "JavaScript", "HTML", "CSS", "Git"],
        "description": "Developed a system to perform real-time emotion classification from a live webcam feed. I trained a custom deep learning model on facial expression data to achieve high-accuracy classification. The model was integrated into a user-friendly web interface, served by a Flask backend that uses OpenCV for image processing. This project demonstrates skills in computer vision, model deployment, and front-end integration.",
    },
    {
        "title": "Full-Stack Podcast Management Web App",
        "date": "2023-01-01",
        "featured": False,
        "excerpt": "Developed a user-friendly web application for discovering, managing, and listening to podcasts, built with a classic LAMP stack.",
        "tech_stack": ["PHP", "JavaScript", "Bootstrap", "CSS", "HTML", "Git"],
        "description": "Built a full-stack podcast web application from the ground up. The platform provides core features for a modern podcast listener, including subscription management, playlist creation, and an intuitive playback interface. This project demonstrates foundational web development skills, including front-end design, back-end logic, and database management.",
    },
    {
        "title": "Content-Based Fashion Recommendation System",
        "date": "2022-07-01",
        "featured": True,
        "excerpt": "Built an end-to-end fashion recommendation system using ResNet-50 for deep feature extraction and KNN for similarity matching.",
        "tech_stack": ["Python", "TensorFlow", "NumPy", "Scikit-learn", "Streamlit", "Git", "Google Colab"],
        "description": "Developed a content-based recommendation system for fashion apparel. The system takes an input image of a clothing item, uses a pre-trained ResNet-50 model to extract deep visual features, and then employs a K-Nearest Neighbors (KNN) algorithm to find and suggest similar-looking products from an inventory. The project was prototyped in Google Colab and deployed as an interactive web app using Streamlit.",
    },
    {
        "title": "2D Endless Runner Game with OpenGL",
        "date": "2022-04-01",
        "featured": False,
        "excerpt": "Developed a 2D Chrome Dino-style endless runner game from scratch using C++ and the OpenGL graphics library (freeglut).",
        "tech_stack": ["C++", "OpenGL (freeglut)", "Git"],
        "description": "Built a complete 2D endless runner game, inspired by the Chrome Dino game, using low-level graphics programming with OpenGL. The project features an infinite horizontally scrolling background, player character controls, collision detection, and dynamic difficulty scaling. I also implemented text rendering for scoring. This project demonstrates a strong understanding of computer graphics principles and C++ development.",
    },
]

# Filenames the portfolio writer must keep producing. Regenerating a project
# under a different slug would strand the old file and break its permalink, so
# any slug the algorithm can't reproduce is pinned here explicitly.
PORTFOLIO_SLUG_OVERRIDES = {
    "2D Endless Runner Game with OpenGL": "chrome-dingo-clone-build-with-opengl",
    "AIG: A Community & Career Platform for AIUB Students": "community-platform-for-aiub-students--aig",
    "Content-Based Fashion Recommendation System": "fashion-recommendation-system-using-resnet-50",
    "DeepCrawl-Chat: An Intelligent Web Crawler and RAG System": "deepcrawl-chat-intelligent-web-crawler-and-rag-system",
    "EasyQuery: A Conversational Database Query System": "easyquery-conversational-database-query-system",
    "Full-Stack Podcast Management Web App": "podcast-web-app",
    "Intelligent YouTube Video Summarizer and QA System": "youtube-video-summarizer",
    "Kidney Tumor & Stone Classification with MLOps": "kidney-tumors-and-stones-classification",
    "MediChat: A RAG-Powered Medical Chatbot": "medichat-assistant",
    "Real-Time Emotion Classification from Facial Expressions": "real-time-emotion-classification-from-face-images",
    "SpectraClassify: No-Code Custom Image Classification": "spectraclassify",
}

FRONT_MATTER_RE = re.compile(r"\A---\n.*?\n---\n", re.DOTALL)


def slugify(title):
    if title in PORTFOLIO_SLUG_OVERRIDES:
        return PORTFOLIO_SLUG_OVERRIDES[title]
    slug = title.lower().replace(" ", "-").replace(":", "").replace("--", "-")
    return "".join(c for c in slug if c.isalnum() or c == "-")


def write_cv(path="_pages/cv.md"):
    """Rewrite the CV body, keeping any front matter the file already has."""
    front_matter = CV_FRONT_MATTER.format(today=date.today().isoformat())
    if os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            existing = f.read()
        match = FRONT_MATTER_RE.match(existing)
        if match:
            front_matter = match.group(0)
        else:
            print(f"warning: {path} has no front matter; writing the default block")

    with open(path, "w", encoding="utf-8") as f:
        f.write(front_matter + CV_BODY)
    print(f"Updated {path}")


def write_portfolio(directory="_portfolio"):
    os.makedirs(directory, exist_ok=True)
    for project in projects:
        filename = os.path.join(directory, slugify(project["title"]) + ".md")

        lines = [
            "---",
            'title: "{}"'.format(project["title"]),
            'excerpt: "{}"'.format(project["excerpt"]),
            "collection: portfolio",
            "date: {}".format(project["date"]),
        ]
        if project.get("featured"):
            lines.append("featured: true")
        if project.get("tech_stack"):
            lines.append("tech_stack:")
            lines += ['  - "{}"'.format(item) for item in project["tech_stack"]]
        lines += ["---", "", project["description"], ""]

        with open(filename, "w", encoding="utf-8") as f:
            f.write("\n".join(lines))
        print("Created {}".format(filename))


def write_tsvs():
    for path, content in (
        ("markdown_generator/publications.tsv", publications_tsv),
        ("markdown_generator/talks.tsv", talks_tsv),
    ):
        with open(path, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"Updated {path}")


def run_generators():
    """publications.py / talks.py read their TSV from the working directory."""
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


if __name__ == "__main__":
    write_cv()
    write_tsvs()
    run_generators()
    write_portfolio()
    print("Done updating website.")
