# CV remake

**Turn a tech CV into a clear, one-page CV that shows what you actually did.**

A Claude skill that reviews your CV bluntly, rewrites it in Markdown, then builds the PDF if you want it.

## What you get

**Step 1, in the first reply (text only):**
- **An honest review** of layout, design, structure and content, tied to your own lines, including what already works
- **The reasons behind each change**, so you learn why a line was rewritten that way
- **A full one-page rewrite in Markdown**, easy to copy
- **Sharper experience**: impact, KPIs, keywords, AI usage, leadership and teamwork
- **No invented facts**: missing information is left as a placeholder for you to fill in

**Step 2, only if you say yes (PDF):**
- **Update my current CV**: your style, with the fixes applied
- **A new design**: Classic or Clean, built from an HTML template and checked automatically (one page, equal margins, no orphan words, underlined links)

## What it cares about

- One column, one page, equal margins
- Experience first in most cases
- Consistent dates and bullets
- Clickable links that look clickable

## How to use it

Attach your CV as a PDF or image and ask Claude to remake it. Add a job description to tailor it. Claude answers with the review and the Markdown rewrite, then asks whether you want the PDF.

You can also share a longer CV, a LinkedIn PDF export, your portfolio or your GitHub as source material.

## Install

**Claude Code and other coding agents**

```bash
npx skills add choubari/cv-remake
```

Add `-g` to make it available in all your projects.

The PDF step needs Playwright with Chromium (`npm i playwright && npx playwright install chromium`). Without it, you still get the full review and the Markdown rewrite.

**Claude app**: download `cv-remake.skill` from the [latest release](https://github.com/choubari/cv-remake/releases/latest) and upload it as a skill, if your plan or organization allows it.

## Testing

`node tests/crash-test.mjs` builds CVs of many sizes and awkward contents (long links, accents, special characters, missing sections) from both templates on Letter and A4, and checks that each page is either correct or honestly refused. It also sweeps from tiny to huge to make sure there is no size in between where the PDF step breaks.

## Made by Kawtar Choubari

Software engineer, public speaker and content creator.

[Portfolio](https://choubari.com) · [GitHub](https://github.com/choubari) · [LinkedIn](https://www.linkedin.com/in/choubari/) · [X](https://x.com/choubari_) · [Instagram](https://instagram.com/choubari_/)

Have a project in mind? [Let's talk](https://choubari.com/contact/).

If this skill helped your CV, star the repository and share it with someone who is job hunting.
