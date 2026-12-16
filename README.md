# Raiyan Mahmud: Portfolio

Personal portfolio featuring machine-learning, NLP, data and web projects built in Python and JavaScript. The site is a static page with no build step or framework.

**Live site:** https://raiyanmahmud.vercel.app/

## What is on the page

- **Seven projects:** Chess engine, DocuMind, Dhaka air-quality outlook, TinyDL, Book Price Scraper, Cats & Dogs Image Classifier, and Flo. Each project links to its live demo or showcase and source code.
- **Project screenshots** show the apps in use and open in an accessible image-preview dialog. The dialog closes with its Close button, by clicking outside, or with Escape.
- **About, skills and languages.**
- **Education and courses.**
- **Certifications.** Each certificate can open in an accessible dialog and includes a verification link.
- **GitHub activity dashboard.** Shows public repository totals, stars, forks, followers, following, contributions and recently updated repositories. The contribution heatmap shows date/count tooltips on desktop and reveals the selected day on tap or keyboard activation.
- **Contact form.** Messages are delivered to my email through [FormSubmit](https://formsubmit.co/).

Cats & Dogs extends a freeCodeCamp challenge. TinyDL was inspired by Andrej Karpathy's micrograd.

## Design and engineering notes

- **Mostly static.** `index.html` holds the page markup, styles and script, with no frontend framework or build step. `api/github-stats.js` is a Vercel serverless function for live GitHub data. The `images/` folder contains project screenshots and optional portrait and certificate images.
- **Progressive enhancement.** Core content and navigation remain available without JavaScript. The GitHub dashboard, mobile menu, theme toggle, image-preview dialogs, and enhanced contact-form feedback require JavaScript.
- **Light and dark themes.** The page follows the system setting. The toggle stores a choice only when it differs from the system preference.
- **Accessibility.** Semantic HTML, a skip link, visible keyboard focus, keyboard-operable image previews, a native `<dialog>` that returns focus to its opener, and `aria-current` on the section in view. Motion respects `prefers-reduced-motion`.
- **GitHub dashboard performance.** The backend batches profile, repository and contribution data into a GraphQL request, edge-caches responses, and the browser immediately displays the last successfully fetched public snapshot while refreshing. The heatmap scrolls horizontally on narrow screens.
- **Fonts.** Hanken Grotesk from Google Fonts, with system fonts as a fallback.

## Images

Place these files in an `images/` folder next to `index.html`. Missing optional portrait and certificate images are hidden gracefully.

| File | Used for |
| --- | --- |
| `chess-lab.png` | Chess Lab project screenshot |
| `documind-preview.png` | DocuMind showcase screenshot |
| `dhaka-air.png` | Dhaka air-quality outlook screenshot |
| `flo-screenshot.png` | Flo dashboard screenshot |
| `tinydl-preview.png` | TinyDL digit-demo screenshot |
| `book-tracker.png` | Book Price Scraper screenshot |
| `cats-dogs.png` | Cats & Dogs classifier screenshot |
| `profile.jpg` | Portrait in the About section (optional) |
| `cert-ml-freecodecamp.jpg` | Machine Learning with Python certificate (optional) |
| `cert-data-freecodecamp.jpg` | Data Analysis with Python certificate (optional) |
| `cert-ai-ibm.jpg` | IBM AI Fundamentals certificate (optional) |
| `cert-ethical-hacker.png` | Cisco Networking Academy Ethical Hacker course completion certificate (optional) |
| `google-cloud-data-analytics-certificate.png` | Google Cloud Data Analytics Certificate (optional) |
| `cert-mcp-anthropic.jpg` | Anthropic Introduction to Model Context Protocol certificate (optional) |
| `cert-sql-sololearn.jpg` | SoloLearn SQL Intermediate certificate (optional) |

## Run it locally

Opening `index.html` directly works for most features. The contact form needs the page served over HTTP. From this folder, run:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Deploy to GitHub Pages

1. Push `index.html`, `README.md`, and the `images/` folder to the `main` branch.
2. In the repository, open **Settings → Pages**.
3. Set the source to **Deploy from a branch**, choose `main` and `/ (root)`, and save.

## Contact form setup

The form posts to FormSubmit using the same address as its `action`:

```html
<form action="https://formsubmit.co/raiyanmahmud484@gmail.com" method="POST">
```

- The first submission sends an activation email to that address. Messages are not delivered until you click the link in it. Check spam too.
- With JavaScript enabled, the form sends in the background and shows feedback. If it cannot confirm delivery, it offers a pre-filled email link as a fallback.
- To send messages somewhere else, change the address in the form's `action`.

## Contact

raiyanmahmud484@gmail.com

## Live GitHub statistics on Vercel

The portfolio's live GitHub dashboard uses the Vercel serverless function at `/api/github-stats`. GitHub Pages serves only static files, so this endpoint requires deployment on Vercel. In Vercel Project Settings → Environment Variables, add `GITHUB_TOKEN` with a read-only fine-grained personal access token that can read public repositories, then redeploy. Do not put the token in client-side code or commit it to this repository.

For local development, install dependencies and run `npx vercel dev`; place the token in an untracked `.env.local` file. The API caches data for 15 minutes. See the deployment instructions in the repository's `README-github-stats.md` for details.
