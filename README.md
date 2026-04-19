# HabitFlow 🌟

![HabitFlow Hero](assets/hero.png) <!-- Update with actual hero image path if available -->

HabitFlow is a meticulously designed, monthly progress hub and habit tracking system. Engineered with an absolute focus on user experience and behavioral consistency, HabitFlow empowers users to actively monitor up to 25 daily habits. 

## 📖 About This Project (Purpose & Vision)

As a software engineer and repository maintainer with decades of experience, I emphasize tools that solve fundamental human challenges gracefully. The purpose of this application is twofold:

1. **Psychological Reinforcement**: It bridges the gap between intention and action. Tracking habits visually—through a responsive grid and live analytical charts—capitalizes on the "Don't Break the Chain" methodology. It gives users immediate dopamine-driven feedback upon completing daily routines, making habit formation highly effective and intrinsically rewarding.
2. **Data Dignity & Ownership**: In an era of overly complex, subscription-based applications that hoard user data, HabitFlow offers a refreshing, client-side alternative. By supporting JSON imports/exports and living entirely within the browser, the user retains 100% control over their personal growth data.

Whether it is for hitting fitness goals, maintaining mental health protocols, or establishing rigid productivity routines, HabitFlow adapts seamlessly.

## ✨ Core Features

- **Dynamic Habit Grid**: A responsive matrix allowing fluid tracking of up to 25 distinct habits across any month and year.
- **Advanced Analytics & Visuals**: Live-rendering Line, Bar, and Donut charts that give a macroscopic view of daily and weekly progress trajectories.
- **Affirmation Engine**: A customizable mental reinforcement card to maintain intention and focus throughout the month.
- **Local Data Persistence**: State is maintained via `localStorage`, ensuring zero data loss between sessions without the need for a web server or database.
- **JSON Import/Export**: Robust data portability allowing users to back up trackers or migrate between devices.
- **Print / PDF Engine**: A beautifully formatted, dedicated CSS print stylesheet generating physical tracker templates directly from the digital interface.
- **Zero Dependencies Architecture**: Built entirely with Vanilla JavaScript, HTML5, and pure CSS, minimizing technical debt and maximizing performance.

## 🛠 Tech Stack

- **HTML5**: Semantic web architecture.
- **Vanilla CSS3**: Engineered for performance utilizing deep knowledge of Flexbox, CSS Grid, and custom properties (variables) for consistent theming and high-end aesthetics. No CSS frameworks are used, reducing bloat.
- **Vanilla JavaScript (ES6+)**: Clean, modularized logic broken down into distinct domains (`app.js`, `habits.js`, `charts.js`, `grid.js`, etc.) for exceptional maintainability.

## 🚀 Getting Started

To run HabitFlow locally, you require no build tools, no package managers, and no servers. 

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/habitflow.git
   ```
2. **Open the App:**
   Simply double-click `index.html` to open it in any modern web browser.
3. **Alternatively, use a local server:**
   ```bash
   # If you use python:
   python3 -m http.server 8000
   ```
   Navigate to `http://localhost:8000`

## 🗄 Repository Maintenance Guide

Maintaining a pristine repository is crucial to longevity. Here are the standards guiding this project:

- **Branching Strategy**: Keep `main` solely for production-ready code. Use descriptive feature branches (e.g., `feature/dark-mode` or `fix/chart-rendering`).
- **Commit Messages**: Utilize conventional commit standards (`feat:`, `fix:`, `docs:`, `chore:`). Commits should represent a single logical change. 
- **Code Quality**: Keep the Vanilla JS modules small and strictly concerned with their domain (Separation of Concerns). Avoid deep nesting and bloated function bodies.
- **Issue Tracking**: Use GitHub Issues rigorously for bugs and feature requests. Tag issues accordingly before beginning work.

---
*Created with intention by Pradeep Kumar. Maintain your chain, maintain your progress.*
# habitflow
