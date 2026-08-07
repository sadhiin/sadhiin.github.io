# Migration Guide: Moving from Academic Pages to Jekyll Chirpy Theme

This guide details the step-by-step process of migrating your personal academic website contents from the current **Academic Pages** Jekyll setup (`sadhiin.github.io`) to a new repository or local build based on the **Chirpy** Jekyll theme, drawing accurate configuration patterns from the `ahammadnafiz/ahammadnafiz.github.io` template.

---

## Migration Strategy Overview

The **Academic Pages** template uses local layouts, styling folders, and custom Jekyll collections (`_publications/`, `_talks/`, `_teaching/`, `_portfolio/`). 

In contrast, **Chirpy** is a gem-based (or remote) theme that organizes standalone sidebar navigation items as tabs (`_tabs/`) and handles most content (blog, projects, publications) as standard posts (`_posts/`) grouped under **categories** and **tags**. 

The easiest and most maintainable way to migrate is to:
1. Initialize a new repository using the official [Chirpy Starter](https://github.com/cotes2020/chirpy-starter) template.
2. Update the custom Python script (`scripts/update_site_from_resume.py`) to generate Chirpy-compatible markdown files instead of Academic Pages collections.
3. Move existing static posts to the new `_posts/` directory and update their front matter.
4. Customize Chirpy settings in `_config.yml`.

---

## Step 1: Initialize the New Repository (Chirpy)

1. Go to the [Chirpy Starter Repository](https://github.com/cotes2020/chirpy-starter).
2. Click **Use this template** > **Create a new repository**.
3. Name your new repository (e.g., `sadhiin.github.io` if replacing the old one, or use a temporary name like `chirpy-portfolio` first).
4. Clone your new repository locally:
   ```bash
   git clone https://github.com/sadhiin/[your-new-repo].git
   cd [your-new-repo]
   ```

---

## Step 2: Merge Configurations (`_config.yml`)

Create or update the target `_config.yml` based on the Chirpy configuration. Here is how your `_config.yml` settings should map:

```yaml
# 1. Theme Configuration
theme: jekyll-theme-chirpy
remote_theme: cotes2020/jekyll-theme-chirpy

# 2. Jekyll Plugins (Required by Chirpy)
plugins:
  - jekyll-paginate
  - jekyll-redirect-from
  - jekyll-seo-tag
  - jekyll-archives
  - jekyll-sitemap
  - jekyll-feed

# 3. Language & Timezone
lang: en
timezone: Asia/Dhaka

# 4. Site Metadata
title: Shanjidul Islam Sadhin
tagline: AI Engineer · Multimodal & RAG Systems
description: >-
  Applied AI Engineer building production-ready multimodal & RAG systems.
  Focused on scalable serving and MLOps.
url: "https://sadhiin.github.io"

# 5. Social & Contact Links
github:
  username: sadhiin
twitter:
  username: sadhiin_
social:
  name: Shanjidul Islam Sadhin
  email: sadhin.aiub.cse@gmail.com
  links:
    - https://github.com/sadhiin
    - https://twitter.com/sadhiin_
    - https://scholar.google.com/citations?user=u8gTAlQAAAAJ
    - https://orcid.org/0009-0004-2862-7777
    - https://www.researchgate.net/profile/Md-Shanjidul-Sadhin

# 6. Analytics & Verification
google_site_verification: "LjGWmzvId_y8cZsvXLzhhHuG3hnQWMHIsoR9V8Y2txY"

# 7. Theme Mode (Leave empty to let user toggle dark/light mode)
theme_mode: 
```

---

## Step 3: Migrate Sidebar Navigation (Tabs)

Academic Pages defines sidebar tabs via `_data/navigation.yml` and files in `_pages/`.
Chirpy defines tabs automatically using markdown files located in the `_tabs/` folder.

1. Create a `_tabs/` directory in your new project if it does not exist:
   ```bash
   mkdir _tabs
   ```
2. Create the following files inside `_tabs/` with Chirpy front matter:
   - **`about.md`** (Order: 1, Icon: `fas fa-info-circle`)
   - **`categories.md`** (Order: 2, Icon: `fas fa-stream`)
   - **`tags.md`** (Order: 3, Icon: `fas fa-tags`)
   - **`archives.md`** (Order: 4, Icon: `fas fa-archive`)
   - **`cv.md`** (Order: 5, Icon: `fas fa-file-alt`)

Example `_tabs/cv.md` front matter:
```yaml
---
icon: fas fa-file-alt
order: 5
---

# Page content goes here (rendered as markdown)
```

---

## Step 4: Adapt & Update the Python Automation Script

Since your content is programmatically managed by `scripts/update_site_from_resume.py`, you can modify this script to export files directly into Chirpy's format.

### Modifying `update_site_from_resume.py`

#### 1. Move CV generation target
Change the destination file from `_pages/cv.md` to `_tabs/cv.md` and update its front matter headers:
```python
# Change from:
cv_content = """---
layout: archive
title: "CV"
permalink: /cv/
author_profile: true
redirect_from:
  - /resume
---
...
"""

# To (Chirpy compatible):
cv_content = """---
icon: fas fa-file-alt
order: 5
title: "CV"
---
...
"""
```

#### 2. Convert Projects, Publications, and Talks to Posts
In Chirpy, instead of custom collections like `_portfolio/`, it is best to place these items as posts under `_posts/` with distinct categories (e.g. `Projects`, `Publications`, `Talks`). This automatically populates them in the **Categories** and **Archives** tabs.

Modify the script's directory creation and file generation logic:

```python
# Define directories
posts_dir = "_posts"

# Helper function to format dates to Chirpy post dates (YYYY-MM-DD HH:MM:SS +0600)
def get_chirpy_date(date_str):
    return f"{date_str} 12:00:00 +0600"

# Generate Portfolio items as Posts
for project in projects:
    slug = project["title"].lower().replace(" ", "-").replace(":", "").replace("[", "").replace("]", "")
    slug = "".join([c for c in slug if c.isalnum() or c == "-"])
    
    # Filename must match YYYY-MM-DD-title.md format for posts
    filename = f"{posts_dir}/{project['date']}-{slug}.md"
    
    content = f"""---
title: "{project['title']}"
date: {get_chirpy_date(project['date'])}
categories: [Projects]
tags: [portfolio, project]
description: "{project['excerpt']}"
---

{project['description']}
"""
    with open(filename, "w") as f:
        f.write(content)
```

Repeat a similar logic for **publications** and **talks** in the script:
- Publications category: `[Publications]`
- Talks category: `[Talks]`

This keeps your single source of truth (`update_site_from_resume.py`) working flawlessly, but writes files directly into Chirpy's layout structure.

---

## Step 5: Migrate Legacy Posts

If you have manual markdown files in `_posts/`:
1. Copy all `_posts/*.md` files into the new `_posts/` directory.
2. Update their front matter to conform to Chirpy's format:
   - Ensure the `date` is in `YYYY-MM-DD HH:MM:SS +/-TTTT` format.
   - Adjust `tags` to be an array of lowercase strings (e.g. `tags: [rag, llms]`).
   - Use `categories` array instead of singular `category`.

---

## Step 6: Test Locally

Chirpy uses Bundler to run. Set up your environment and launch the local server:

1. Install dependencies:
   ```bash
   bundle install
   ```
2. Run the Jekyll server:
   ```bash
   bundle exec jekyll serve
   ```
3. Open `http://localhost:4000` in your browser. Verify the sidebar tabs, home layout, dark/light toggle, and content categorization.

---

## Step 7: Deployment to GitHub Pages

Chirpy utilizes a GitHub Action workflow to build and deploy.

1. Ensure a deployment workflow file exists in your new repository at `.github/workflows/pages-deploy.yml`. The template should have this default file.
2. In your repository on GitHub:
   - Go to **Settings** > **Pages**.
   - Under **Build and deployment**, set the **Source** to **GitHub Actions**.
3. Push your files to the `main` branch:
   ```bash
   git add .
   git commit -m "Migrate content to Chirpy theme"
   git push origin main
   ```
4. Check the **Actions** tab on GitHub to monitor the build. Once completed, your new site will be live at `https://sadhiin.github.io/`.
