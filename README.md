# 🤖 AI Resume Checker – Intelligent Resume Analysis & Career Assistant

<p align="center">
  <strong>An intelligent web application designed to evaluate resumes, identify improvement areas, and analyze job-specific keyword compatibility.</strong>
</p>

## 📌 Project Overview

**AI Resume Checker** is a web-based application developed using React.js and Vite that helps job seekers evaluate and improve their resumes through automated analysis.

The application examines resume content, evaluates its structure and quality, identifies weak phrases, highlights action verbs, and measures keyword compatibility against a given job description. It generates an overall resume score along with detailed recommendations to help candidates improve their professional profiles.

Additionally, the application provides an optional AI-powered review using the Anthropic Claude API, offering personalized feedback and suggestions for rewriting resume content.

## 🎯 Project Objectives

- Automate the initial evaluation of resumes.
- Identify missing sections and important contact information.
- Improve resume quality through actionable recommendations.
- Evaluate the use of measurable achievements and strong action verbs.
- Analyze keyword compatibility with specific job descriptions.
- Provide AI-generated suggestions for professional resume improvement.

## ✨ Key Features

### 1. Resume Upload & Text Extraction
- Upload resumes in PDF, DOCX, and TXT formats.
- Extract resume content automatically.
- Paste resume content directly into the application.
- Drag-and-drop file upload functionality.

### 2. Intelligent Resume Scoring
- Generates an overall resume score out of 100.
- Evaluates contact information and resume structure.
- Analyzes content quality, length, and writing tone.
- Provides individual scores for different evaluation categories.

### 3. Resume Improvement Recommendations
- Identifies missing resume sections.
- Detects weak and frequently used phrases.
- Recommends stronger action verbs.
- Highlights the importance of measurable achievements.
- Provides specific suggestions for improving resume content.

### 4. Job Description & Keyword Matching
- Accepts job descriptions for comparison.
- Extracts important keywords from job requirements.
- Identifies matching and missing keywords.
- Calculates a job compatibility score.

### 5. Annotated Resume Analysis
- Highlights weak phrases and important content.
- Identifies action verbs and measurable achievements.
- Helps users understand which parts of their resumes require improvement.

### 6. AI-Powered Resume Review
- Optional integration with Anthropic Claude API.
- Generates detailed resume feedback.
- Suggests improved resume bullet points.
- Identifies missing skills and relevant keywords.
- Provides a rewritten professional summary.

### 7. Interactive User Interface
- Clean and responsive application interface.
- Interactive resume analysis dashboard.
- Separate tabs for fixes, marked-up resume, keywords, and AI review.
- Sample resume option for testing.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Programming Language | JavaScript (ES6+) |
| Styling | CSS3 |
| PDF Processing | PDF.js |
| DOCX Processing | Mammoth.js |
| AI Integration | Anthropic Claude API |
| Package Management | npm |
| Development Tools | Visual Studio Code, Git, GitHub |

## ⚙️ Application Workflow

1. **Upload Resume:** Upload a PDF, DOCX, or TXT file, or paste resume content.
2. **Extract Content:** Extract text from the uploaded document.
3. **Analyze Resume:** Evaluate the resume using rule-based analysis.
4. **Calculate Score:** Generate an overall score based on different evaluation categories.
5. **Identify Improvements:** Detect missing sections, weak phrases, and content-related issues.
6. **Match Keywords:** Compare resume keywords with the provided job description.
7. **Generate AI Review:** Optionally request detailed feedback through the Claude API.
8. **Improve Resume:** Apply the recommendations to strengthen the resume.

## 🏗️ Project Structure

```text
ai-resume-checker/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── ScoreRing.jsx
│   │   └── Annotated.jsx
│   │
│   ├── utils/
│   │   ├── analyzer.js
│   │   ├── parseFile.js
│   │   └── aiReview.js
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
│
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 🔍 Core Modules

**1. analyzer.js**

Implements rule-based resume evaluation, including resume scoring, section detection, action verb analysis, measurable achievement detection, and keyword matching.

**2. parseFile.js**

Handles text extraction from PDF, DOCX, TXT, and Markdown files using PDF.js and Mammoth.js.

**3. aiReview.js**

Integrates the Anthropic Claude API to generate detailed resume reviews and personalized improvement suggestions.

**4. ScoreRing.jsx**

Displays the overall resume evaluation score through a visual score indicator.

**5. Annotated.jsx**

Displays the resume with highlighted content to make improvement areas easier to identify.

**6. App.jsx**

Manages the application interface, resume uploads, user inputs, analysis results, and AI review interactions.

## 🚀 Installation & Setup

**Step 1: Clone the Repository**

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

**Step 2: Navigate to the Project Directory**

```bash
cd ai-resume-checker
```

**Step 3: Install Dependencies**

```bash
npm install
```

**Step 4: Start the Development Server**

```bash
npm run dev
```

**Step 5: Open the Application**

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

## 🔐 Privacy & Security

- Standard resume analysis is performed locally in the browser.
- Resume content is not uploaded to a project backend during standard analysis.
- AI review is optional and sends resume content to Anthropic when requested.
- The API key is entered by the user and is not saved by the application.

**Production consideration:** The current AI integration calls Anthropic directly from the browser. A secure backend should be implemented to protect API credentials before production deployment.

## 🌱 Future Enhancements

- ATS compatibility evaluation.
- Advanced resume formatting analysis.
- Support for additional document formats.
- Resume improvement and rewriting suggestions.
- Multiple job description comparisons.
- Resume report generation and PDF downloads.
- Secure backend integration for AI services.
- User authentication and personalized analysis history.

## 💡 Project Benefits

- Helps job seekers identify resume weaknesses.
- Reduces manual effort in reviewing resumes.
- Improves professional resume presentation.
- Helps candidates align their resumes with job requirements.
- Provides practical recommendations for career preparation.

## 👨‍💻 Developer

**Shaik Shane Rabbani**

Aspiring Software Engineer | Full-Stack Developer | Problem Solver

**GitHub:** [RABBANI2006-wq](https://github.com/RABBANI2006-wq)

---

⭐ **If you find this project useful, consider giving it a star!**

*Developed to make resume evaluation smarter, simpler, and more effective.*
