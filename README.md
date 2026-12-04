# 🧭 PathPilot – Personal Career OS

A career companion for students who don't know where to start. It takes a student from "which stream?" to a concrete weekly plan, and keeps them on track.

## Problem
After Class 10 the question is *which stream?*; in college it is *which skills, projects, internships?* Courses, hackathons and jobs are scattered across dozens of sites, and students have no single guide.

## What it does
| Block | Feature |
|---|---|
| Discover | Interest-based career matching with match %, degree paths and key skills |
| Roadmap | 5-phase roadmap (Explore, Learn, Build, Participate, Present) adapted to Class 10 / Intermediate / College, with milestone tracking |
| Opportunities | Deadline tracker for hackathons, internships and scholarships, with countdown highlights |
| Login | Sign up / log in / guest demo; progress stored per account (browser-only demo auth, SHA-256 hashed passwords) |
| Dashboard | Career-readiness score, streaks, XP levels, badges, today's focus |
| Skill-gap tracker | Self-rating sliders per skill against a target, with a "focus next" suggestion |
| Theme | Light / dark toggle |
| Career agent | Weekly action plan sized to the student's hours, task swapping, progress-aware nudges |

The student stays in control: they can change career, swap any task, or regenerate the plan at any time.

## Demo script (one student's journey, ~3 min)
1. Onboard: Class 12, interests "Coding" + "Data & AI", 6 hrs/week.
2. Pick the top match on **Discover**.
3. Open **This week**, tick two tasks, swap one.
4. Open **Roadmap** and watch progress move.
5. Add a hackathon on **Opportunities** and see the countdown.

## Tech
- Vanilla HTML / CSS / JavaScript, no build step
- Career data in `data/careers.json` (add a career by adding an object)
- Progress saved in the browser (`localStorage`)
- Built with: _fill in: Google AI Studio / Google Antigravity_

## Project structure
```
index.html
css/styles.css
js/app.js
data/careers.json
vercel.json
package.json
```

## Run locally
```bash
npm start      # serves on http://localhost:3000
```
(Open through a server: the app loads `data/careers.json` with `fetch`.)

## Deploy to Vercel
1. Push this folder to a public GitHub repo.
2. On [vercel.com](https://vercel.com) choose **Add New → Project** and import the repo.
3. Framework preset: **Other**. No build command, no output directory. Click **Deploy**.

Or with the CLI: `npx vercel --prod`.

## Roadmap / scalability
- Replace rule-based matching with an LLM (Gemini) interest and aptitude assessment
- LLM-generated personalised roadmaps and weekly plans (RAG over courses and opportunities)
- Live opportunity feeds (hackathons, internships) with email/WhatsApp reminders
- Real authentication (Supabase / Firebase) and cloud sync, regional-language support, mentor and school dashboards

## License
MIT
