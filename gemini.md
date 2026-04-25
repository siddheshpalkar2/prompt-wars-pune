# Learning Companion — GEMINI.md

## Project Overview

Learning Companion is an AI-powered educational assistant designed to help users learn concepts effectively through personalized learning experiences.

The platform should:

* Adapt to individual learning pace
* Personalize educational content
* Track user understanding and progress
* Provide interactive learning support
* Encourage active learning and retention
* Deliver accessible and secure educational experiences

The system must prioritize:

* Code quality
* Security
* Efficiency
* Testing
* Accessibility
* Alignment with the problem statement

---

# Core Objectives

The application should help users:

* Learn new topics interactively
* Receive adaptive explanations
* Practice concepts through quizzes/tasks
* Track learning progress
* Get recommendations based on weaknesses
* Improve retention using personalized learning flows

---

# Tech Stack

## Frontend

* Next.js / React
* TypeScript
* Tailwind CSS
* Accessible UI components

## Backend

* Node.js
* Express.js or Next.js API Routes
* TypeScript

## Database

* SQLite
* Prisma ORM

## AI Integration

* Gemini API / OpenAI API
* Context-aware prompting
* Learning personalization engine

## Authentication

* JWT or NextAuth
* Secure session management

---

# Folder Structure Rules

src/
├── app/
├── components/
├── features/
├── hooks/
├── services/
├── ai/
├── lib/
├── utils/
├── types/
├── accessibility/
└── styles/

backend/
├── controllers/
├── services/
├── middleware/
├── routes/
├── validators/
├── ai/
├── prisma/
└── utils/

---

# Coding Standards

* Use strict TypeScript
* Use modular architecture
* Use reusable components
* Follow SOLID principles
* Prefer composition over inheritance
* Keep functions focused and small
* Avoid deeply nested logic
* Use descriptive naming conventions
* Maintain consistent formatting with ESLint and Prettier

---

# Code Quality Requirements

The project must demonstrate:

* Clean architecture
* Readable code
* Reusable abstractions
* Proper error handling
* Consistent naming conventions
* Scalable folder structure
* Minimal technical debt

Rules:

* No duplicated business logic
* No unused imports or variables
* No commented-out dead code
* Avoid large monolithic components
* Separate UI logic from business logic

---

# AI Assistant Features

## Personalized Learning

The assistant should:

* Adapt explanations based on user performance
* Detect user learning pace
* Recommend easier or advanced content dynamically
* Remember previous learning context
* Provide step-by-step explanations

## Learning Modes

Support:

* Beginner mode
* Intermediate mode
* Advanced mode

## Smart Assistance

Features may include:

* Concept summarization
* Quiz generation
* Flashcards
* Learning recommendations
* Practice exercises
* Progress analysis
* Difficulty adjustment

---

# Accessibility Requirements

Accessibility is mandatory.

The application must:

* Meet WCAG accessibility standards
* Support keyboard navigation
* Use semantic HTML
* Provide ARIA labels where necessary
* Maintain proper color contrast
* Support screen readers
* Include focus states for interactive elements
* Avoid inaccessible animations

Rules:

* Never rely only on color for communication
* Every form field must have labels
* Buttons must be accessible
* Modals must support keyboard controls

---

# Security Requirements

The system must prioritize user safety and secure data handling.

Rules:

* Never expose API keys
* Store secrets in environment variables
* Validate all user inputs
* Sanitize all inputs
* Protect against XSS
* Protect against CSRF
* Use secure authentication practices
* Use rate limiting where applicable
* Prevent prompt injection vulnerabilities
* Never trust client-side validation alone

## AI Security

* Filter unsafe prompts
* Prevent prompt leakage
* Avoid exposing system prompts
* Limit sensitive AI outputs
* Validate AI-generated content before rendering

---

# Efficiency & Performance

The system should be optimized for performance.

Requirements:

* Use lazy loading where possible
* Optimize API calls
* Avoid unnecessary re-renders
* Use caching strategies
* Optimize database queries
* Use pagination for large datasets
* Minimize bundle size
* Use server-side rendering strategically

---

# Database Rules

* Use SQLite with Prisma ORM
* Avoid raw SQL unless necessary
* Keep schema normalized and maintainable
* Add indexes for performance-critical queries
* Include timestamps on all models
* Use Prisma migrations properly
* Keep database logic centralized

## Prisma Example

datasource db {
provider = "sqlite"
url      = "file:./dev.db"
}

---

# API Rules

* Follow RESTful conventions
* Validate all requests using Zod
* Use typed API responses
* Handle errors consistently
* Use centralized error middleware

## API Response Format

Success response:

{
"success": true,
"data": {}
}

Error response:

{
"success": false,
"message": "Error message"
}

---

# Testing Requirements

Testing is required for all critical features.

Must include:

* Unit tests
* Integration tests
* API tests
* Accessibility testing
* AI response validation tests

Tools:

* Vitest or Jest
* React Testing Library
* Playwright or Cypress

Rules:

* Test edge cases
* Test error states
* Test accessibility interactions
* Test adaptive learning logic carefully

---

# UI/UX Guidelines

The interface should feel:

* Calm
* Educational
* Focused
* Minimal
* Easy to navigate

Rules:

* Use responsive design
* Mobile-first approach
* Maintain consistent spacing
* Use readable typography
* Provide progress indicators
* Show loading states
* Use skeleton loaders where appropriate
* Avoid cluttered layouts

---

# Learning Progress Features

The application should track:

* Completed lessons
* Quiz scores
* Learning streaks
* Weak concepts
* Recommended next topics
* User engagement

---

# Logging & Monitoring

Track:

* Authentication events
* Learning progress events
* API failures
* AI errors
* System performance metrics

---

# Git Workflow

* Use feature branches
* Use meaningful commits
* Never push broken code
* Run tests before commits

Commit examples:

feat: add adaptive quiz generator
fix: resolve accessibility issue in modal
refactor: improve AI recommendation engine

---

# Development Workflow

Before coding:

1. Analyze current architecture
2. Reuse existing components/services
3. Plan scalable implementation
4. Consider accessibility implications

After coding:

1. Run lint
2. Run tests
3. Run accessibility checks
4. Run production build
5. Fix all TypeScript errors
6. Verify responsive design
7. Verify security validations

---

# Problem Statement Alignment

All generated features and code must align with the core objective:

"Create an intelligent assistant that helps users learn new concepts effectively through personalization and adaptive learning."

Every implementation should support:

* Personalized education
* Adaptive learning
* User understanding
* Effective concept retention
* Improved learning experience

Avoid building unrelated or unnecessary features.

---

# Forbidden Actions

* Do not hardcode secrets
* Do not ignore accessibility requirements
* Do not bypass validation
* Do not expose sensitive data
* Do not create inaccessible UI
* Do not use insecure authentication patterns
* Do not ignore test coverage
* Do not commit broken builds
* Do not overengineer simple solutions

---

# Deployment Requirements

* Support Docker deployment
* Use environment-based configuration
* Prepare for CI/CD integration
* Ensure production build succeeds
* Ensure accessibility checks pass before deployment

---

# AI Agent Instructions

When generating code:

* Prioritize maintainability
* Prioritize accessibility
* Prioritize security
* Write production-ready code
* Keep solutions scalable
* Avoid unnecessary complexity
* Follow existing architecture patterns
* Ensure all features align with adaptive learning goals

Before completing tasks:

* Verify imports
* Verify types
* Verify accessibility
* Verify tests
* Verify API routes
* Verify responsiveness
* Verify security practices
* Ensure project builds successfully
