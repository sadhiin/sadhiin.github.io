---
layout: archive
title: "CV"
permalink: /cv-json/
author_profile: false
sitemap: false
redirect_from:
  - /resume-json
---

{% include base_path %}

{% include cv-template.html %}

{% comment %}
  Two fixes here, both pre-existing and both owned by Phase 4 with the rest of
  the CV (docs/09-migration-tracker.md):

  - The PDF button linked to files/cv.pdf unconditionally. That file has never
    been in the repo, so the button was a guaranteed 404 — the only broken
    internal link on the site. It now renders only if the PDF is actually there.
  - "View Markdown CV" linked to `{{ base_path }}`, which is the site root, not
    the CV. It sent you to the homepage. It now points at /cv/.
{% endcomment %}
<div class="e-actions e-cv-actions">
  {% assign cv_pdf = site.static_files | where: "path", "/files/cv.pdf" | first %}
  {% if cv_pdf %}
    <a href="{{ base_path }}/files/cv.pdf" class="e-btn e-btn--accent">Download CV as PDF</a>
  {% endif %}
  <a href="{{ base_path }}/cv/" class="e-btn">View Markdown CV</a>
</div>
