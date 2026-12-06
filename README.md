# Blox Learning Arena — GitHub Pages Starter Template

A modular, Roblox-inspired interactive STEM lab platform ready for **GitHub Pages**.

## Folder Structure
```text
blox_learning_arena/
├── index.html          # Fixed Main Hub (reads data/catalog.json automatically)
├── lab.html            # Unified Lab Engine (Learn / Practice / Exam Arena + Uneditable Image Scorecard)
├── assets/
│   ├── theme.css       # Comfortable Navy Dark Mode + Classroom Light Mode
│   └── engine.js       # Game Engine, Self-Test Validator, Shop, Noob Notebook & Canvas PNG Generator
└── data/
    └── catalog.json    # Currently empty [] — add your lesson metadata here!
```

## How to Deploy on GitHub Pages
1. Create a new repository on GitHub and upload all files from this folder.
2. Go to **Settings → Pages → Build and deployment → Source: Deploy from a branch (`main` / `/root`)**.
3. Your Arena Hub will be live in ~1 minute!

## How to Add a New Lab
1. Drop your generated lesson file into `data/` (e.g., `data/g6-math-u3.json`).
2. Add one entry to `data/catalog.json`:
```json
[
  {
    "id": "g6-math-u3",
    "title": "Unit 3: Ratios & Unit Rates Obby",
    "grade": "Grade 6",
    "subject": "Math",
    "lang": "en",
    "icon": "🧱",
    "stagesCount": 16,
    "isNew": true,
    "description": "Master ratios, unit rates, and ratio tables across 3 modes."
  }
]
```
3. Commit and push — the new lab card appears automatically on `index.html`!
