---
title: "Kidney scan classifier: finds tumors and stones"
excerpt: "A medical image classifier for kidney scans, with versioned data and automated training and deployment."
collection: portfolio
name: "Kidney scan classifier"
art: kidney
kind: vis
order: 9
one_liner: "Finds tumors and stones in scans"
summary: "A medical image classifier with versioned data and automated training and deployment."
date: 2023-11-01
tech_stack:
  - "Python"
  - "TensorFlow"
  - "DVC"
  - "Git"
  - "MLOps"
  - "DagsHub"
---

The model looks at a kidney scan and says whether it shows a tumor or a stone.

Much of the work was around the model. DVC keeps every version of the data, so a result can be reproduced later. A CI/CD pipeline does the training and the deployment, so neither is a manual job.
