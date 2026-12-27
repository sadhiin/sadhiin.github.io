---
title: "Fashion recommender: finds clothes that look alike"
excerpt: "Give it a photo of a piece of clothing and it suggests others that look similar, using ResNet-50 and nearest neighbours."
collection: portfolio
name: "Fashion recommender"
art: fashion
kind: vis
order: 11
one_liner: "Finds clothes that look alike"
summary: "ResNet-50 describes each image, and nearest neighbours finds similar ones."
date: 2022-07-01
tech_stack:
  - "Python"
  - "TensorFlow"
  - "NumPy"
  - "Scikit-learn"
  - "Streamlit"
  - "Git"
  - "Google Colab"
---

You give it a photo of a piece of clothing, and it suggests others that look like it.

A ResNet-50 model that was already trained turns each photo into a list of numbers. K-nearest neighbours then picks the items with the closest numbers. I tried the idea in Google Colab first, then put it online as a small Streamlit app.
