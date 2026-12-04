# NODE — Connecting Ideas with People Who Build Them

NODE is a community where people with ideas meet people who can bring those ideas to life.

It brings together thinkers, makers, creators, and problem-solvers to collaborate, build, and turn possibilities into reality.

This repository contains the frontend implementation of the NODE website.

---

## About the Project

The NODE website is designed around a dark, brutalist visual identity with a cinematic browsing experience.

### Design Direction

- Dark, minimal visual language
- Grey, white, and silver palette with subtle orange accents
- Brutalist typography and editorial layouts
- Animated, scroll-driven storytelling
- Interactive 3D network visuals
- Responsive layouts

---

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js | React framework |
| React | UI development |
| TypeScript | Type safety |
| Three.js | 3D graphics |
| React Three Fiber | React integration for Three.js |
| GSAP | Animations and scroll interactions |
| CSS | Styling and responsive layouts |
| Tailwind CSS | CSS tooling |

---

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js (LTS recommended)
- npm
- Git
- Visual Studio Code (recommended)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/node-website.git
```

### 2. Enter the project directory

```bash
cd node-website
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open:

http://localhost:3000

The development server will automatically reload when you make changes.

---

## Project Structure

```text
node-website/
│
├── app/
│   ├── globals.css
│   └── ...
│
├── components/
│   ├── home/
│   │   └── HomeExperience.tsx
│   │
│   ├── navigation/
│   │   └── Navbar.tsx
│   │
│   └── three/
│       ├── NetworkHeroVisual.tsx
│       ├── NetworkScene.tsx
│       └── StoryNetworkVisual.tsx
│
├── public/
│   └── ...
│
├── package.json
├── package-lock.json
└── README.md
```

*The structure above highlights the main areas of the project. Other files may be added as development continues.*

---

## Development Guidelines

To keep the codebase consistent:

- Follow the existing component structure.
- Keep components modular and reusable.
- Avoid unnecessary changes to existing animations.
- Test responsive layouts before committing.
- Keep visual styling consistent with NODE's design identity.
- Do not commit generated build files or dependency folders.
- Never commit API keys, passwords, or private environment variables.

---

## Team Collaboration

We use Git and GitHub for version control.

### Before starting work

Always pull the latest changes:

```bash
git pull origin main
```

### After making changes

Stage your changes:

```bash
git add .
```

Commit with a descriptive message:

```bash
git commit -m "Describe your changes"
```

Push your changes:

```bash
git push origin main
```

### Important

For larger features or experimental changes, create a separate branch instead of directly modifying `main`.

```bash
git checkout -b feature/your-feature-name
```

Push the branch:

```bash
git push -u origin feature/your-feature-name
```

Then open a Pull Request on GitHub so the team can review the changes before merging.

Avoid pushing directly to `main when working on shared features.

---

## Current Development Focus

The current implementation focuses on:

- Cinematic homepage experience
- Animated 3D network sphere
- Scroll-based transitions
- NODE brand identity
- Interactive navigation
- Storytelling sections

Additional pages and functionality will be developed as the project evolves.

---

## Contributing

This is a collaborative project.

If you're part of the NODE development team, you're welcome to contribute ideas, improvements, fixes, and new features.

Before starting major work, coordinate with the team to avoid conflicting changes.

---

**NODE**

Different minds. One direction.

Connect. Build. Launch.
