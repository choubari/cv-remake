# CV remake

**Turn a tech CV into a clear, one-page CV that shows what you actually did.**

A Claude skill that rewrites your CV concisely in Markdown, then explains the changes or builds the PDF if you want.

[![Watch the trailer on YouTube](https://img.youtube.com/vi/cNPHIqBp_bI/maxresdefault.jpg)](https://youtu.be/cNPHIqBp_bI)

**▶ [Watch the trailer on YouTube](https://youtu.be/cNPHIqBp_bI)**

## What you get

**First reply (short, text only):**
- **A one-page rewrite in Markdown**, easy to copy, keeping what works in your style
- **Sharper experience**: impact, KPIs, keywords, AI usage, leadership and teamwork
- **No invented facts**: missing information is left as a `[placeholder]`, with a short list of what to fill in and what was cut

**Then, if you ask:**
- **"Explain why"**: a review of layout, structure and content, tied to your own lines, with the reason behind each change
- **"Build the PDF"**: update your current style, or a new design (Classic or Clean), built from an HTML template and checked automatically (one page, equal margins, no orphan words, underlined links)

## What it cares about

- One column, one page, equal margins
- Experience first in most cases
- Consistent dates and bullets
- Clickable links that look clickable

## How to use it

Attach your CV as a PDF or image and ask Claude to remake it. Add a job description to tailor it. Claude answers with a short note and the Markdown rewrite, then asks whether you want the PDF or an explanation of the changes.

You can also share a longer CV, a LinkedIn PDF export, your portfolio or your GitHub as source material.

## Install

**Claude Code and other coding agents**

```bash
npx skills add choubari/cv-remake
```

Add `-g` to make it available in all your projects.

The PDF step needs Playwright with Chromium (`npm i playwright && npx playwright install chromium`). Without it, you still get the Markdown rewrite and the explanation.

**Claude app**: download `cv-remake.skill` from the [latest release](https://github.com/choubari/cv-remake/releases/latest) and upload it as a skill, if your plan or organization allows it.

## Testing

`node tests/crash-test.mjs` builds CVs of many sizes and awkward contents (long links, accents, special characters, missing sections) from both templates on Letter and A4, and checks that each page is either correct or honestly refused. It also sweeps from tiny to huge to make sure there is no size in between where the PDF step breaks.

## Made by Kawtar Choubari

Software engineer, public speaker and content creator.

[Portfolio](https://choubari.com) · [GitHub](https://github.com/choubari) · [LinkedIn](https://www.linkedin.com/in/choubari/) · [X](https://x.com/choubari_) · [Instagram](https://instagram.com/choubari_/)

Have a project in mind? [Let's talk](https://choubari.com/contact/).

If this skill helped your CV, star the repository and share it with someone who is job hunting.
