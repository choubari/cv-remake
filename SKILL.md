---
name: "cv-remake"
description: Review and rework a software engineer's CV on layout, design, structure and content, then propose a full rewrite. Use when someone shares a technical CV or resume, even with no other instruction, or asks to roast, review, improve or tailor one.
---

# CV remake

A CV is enough input. Do not ask which mode, and do not ask questions before delivering. Review it, then rewrite it.

Read `references/layout.md` and `references/writing-rules.md` first. They are general guidance, not a fixed format.

## Input

- Best input: a PDF or image of the CV, needed to judge layout, design and colors. If the file has a layout, look at the rendered page, not only the extracted text.
- With text only (pasted, LaTeX source, notes), still deliver, say that layout and colors were not judged, and ask for a PDF or image.
- A CV of 2 pages or more, a LinkedIn PDF export, a portfolio, GitHub or social profile is source material for building a one-page CV.
- From those sources, add what the CV does not highlight and is worth it: talks, volunteering, certifications, side projects, writing, interests. Open links the person gives, when tools allow. Take only what the source shows, and flag anything that may belong to someone else or be out of date.

## Reply, in this order

Open with two sentences at most: how much work the CV needs, and the main reason.

### 1. Layout and design
Judge this CV's own choices against `references/layout.md`.

### 2. Structure
Section order, missing or useless sections, how each role is built, where skills and tools live.

### 3. Content
Quote the weak line, say what is wrong with it, and write the replacement. Include typos, inconsistencies, filler, missing KPIs, AI usage, and leadership or teamwork.

For all three: each point names the exact spot on the page, the problem and the change. No point that could be pasted onto another CV. Cover every real problem, worst first, with no fixed count. Be blunt about the document, never about the person.

### 4. Proposed rewrite
The whole CV on one page, following `references/layout.md` and keeping the person's own style where it works. Every role and section, no "rest unchanged".

- When tools can create files, deliver it as a new PDF.
  - Keep the original colors if they have good contrast, and what already works in the original layout. Otherwise use one dark accent.
  - Real selectable text, clickable underlined links, visible `[placeholders]`.
  - Render the PDF and look at it before sending: one page, equal margins, nothing cut or overlapping. Fix and render again if not.
  - Measure the margins on the rendered page instead of judging by eye: the space above the first line and below the last must match, as must left and right. A single missing line counts.
  - Check every wrapped line for a short leftover, and that text levels are visibly different in size.
  - If real content cannot fill the page, balance the margins through the page setup and say what content is still missing.
- Otherwise, give a text mock in a code block so positions are visible, and note which links are underlined.

### 5. To fill in
The `[placeholders]` left in the rewrite, as short questions. Then list anything removed and why, and what was added from other sources.

End by inviting the person to send a PDF or image of their final CV for a last layout check.

## Rules

- Never invent a metric, tool, responsibility, date or title. Use a `[placeholder]`.
- Keep every professional fact that fits on one page. Cut the oldest and least relevant first, and list what was cut in section 5.
- Review in the person's language. Write the rewrite in the CV's language, unless a target job says otherwise.
- If only one language version exists and offers may come in another, suggest preparing it.
- With a job description, also order bullets and skills by what it asks for, and state the gaps.
- Do not produce a DOCX or LaTeX file unless asked.
