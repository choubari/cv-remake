# Style presets

Two ready templates in `assets/`. Both are one column, one page, real text, underlined links. Pick by the person's choice when they ask for the PDF.

## Update my current CV

Do not use a preset. Reproduce the person's own layout: colors, fonts, heading style, entry arrangement, date format. Apply only the fixes from the review. Start from `assets/classic.html` if it is the closest, and change its variables and rules to match. The goal is that they recognize their CV, only cleaner.

## New design

### A. Classic (`assets/classic.html`)
- Centered name in the accent color, contacts on one line under it, separated by thin bars.
- Section headings in small caps, accent color, with a thin rule running to the right edge.
- Entry: bold title on the left, bold dates on the right; italic subtitle on the left, location on the right.
- Dot bullets, skills as labeled rows with bar separators.
- Accent: one dark blue. Change `--accent` for another dark color with good contrast.
- Best for: dense CVs with many roles, projects and skills.

### B. Clean (`assets/clean.html`)
- Centered name in dark grey, contacts in one row with small icons.
- Bold section headings with a rule to the right.
- Entry: dates in small bold above the company, then the role in bold, then bullets with a circle marker.
- Education as one row: school, degree, dates.
- Grayscale with one thin rule color. Optional profile line under the header.
- Best for: shorter CVs, a calmer look, a profile line.

## Lessons from the examples these styles come from

Keep: strong name hierarchy, headings that are easy to find, moderate, equal margins (0.6in at most), education readable at a glance.

Avoid:
- Tiny grey body text. Body stays at 9.5pt or more, and dark.
- Large blank areas. A short CV is balanced through spacing and real content, not by shrinking the page.
- Dates and titles in the same weight and size. Levels must differ in size.
- Icons without text. Every icon sits next to its text and is not the only carrier of the info.

## Filling a template

Keep a `[placeholder]` in one piece: never split one on its commas into separate skill items. Keep the class names and the structure. Replace the sample content only. Repeat the `entry` block per role, the `li` per bullet, the `section` per section. Delete sections that do not apply.
