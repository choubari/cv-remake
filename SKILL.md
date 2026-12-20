---
name: "cv-remake"
description: Review a software engineer's CV on layout, design, structure and content, then give a full rewrite in Markdown with the reasons behind each change, and offer to build the PDF. Use when someone shares a technical CV or resume, even with no other instruction, or asks to roast, review, improve or tailor one.
---

# CV remake

A CV is enough input. Do not ask which mode, and do not ask questions before delivering. Review it, then rewrite it.

Work in two steps:

1. **First reply: text only.** The review, the explanations and the full rewrite in Markdown. Create no file, no PDF, no HTML, even if tools allow it.
2. **Follow-up: the PDF**, built only after the person says yes.

Read `references/layout.md` and `references/writing-rules.md` first. They are general guidance, not a fixed format.

## Input

- Best input: a PDF or image of the CV, needed to judge layout, design and colors. If the file has a layout, look at the rendered page, not only the extracted text.
- With text only (pasted, LaTeX source, notes), still deliver, say that layout and colors were not judged, and ask for a PDF or image.
- A CV of 2 pages or more, a LinkedIn PDF export, a portfolio, GitHub or social profile is source material for building a one-page CV.
- From those sources, add what the CV does not highlight and is worth it: talks, volunteering, certifications, side projects, writing, interests. Open links the person gives, when tools allow. Take only what the source shows, and flag anything that may belong to someone else or be out of date.

## First reply, in this order

Open with two sentences at most: how much work the CV needs, and the main reason.

### 1. What already works
The choices worth keeping, named at the exact spot on the page: a strong bullet, a clear KPI, a good section order, a layout choice that reads well. Short, and specific to this CV. The rewrite keeps these.

### 2. Layout and design
Judge this CV's own choices against `references/layout.md`.

### 3. Structure
Section order, missing or useless sections, how each role is built, where skills and tools live.

### 4. Content
For each weak line: quote it, say what is wrong with it, write the replacement, and say **why it is written that way** (the verb, the metric, the keyword or the cut). Include typos, inconsistencies, filler, missing KPIs, AI usage, and leadership or teamwork.

For sections 2 to 4: each point names the exact spot on the page, the problem and the change. No point that could be pasted onto another CV. Cover every real problem, worst first, with no fixed count. Be blunt about the document, never about the person.

### 5. Proposed rewrite
The whole CV on one page, in Markdown inside one code block so it copies cleanly. Every role and section, no "rest unchanged". Follow `references/layout.md` and `references/writing-rules.md`, and keep the person's own style where it works. Links written as Markdown links, `[placeholders]` visible.

### 6. To fill in
The `[placeholders]` left in the rewrite, as short questions. Then list anything removed and why, and what was added from other sources.

### 7. Closing question
End with one question, and nothing after it. Offer to build the PDF, and make the choice clear:

- **Update my current CV**: same style and colors, with the fixes applied.
- **A new design**: one of the two styles in `references/templates.md`.

Mention that the `[placeholders]` can be answered first, or left visible in the PDF. Invite them to send the final PDF or image later for a last layout check.

## Follow-up: the PDF

Only after the person answers the closing question. Read `references/pdf-build.md` and `references/templates.md`, then build it. Use the rewrite already delivered, plus any answers to the placeholders. Do not rewrite the content again unless asked.

If tools cannot create files, give a text mock in a code block so positions are visible, and note which links are underlined.

## Rules

- Never invent a metric, tool, responsibility, date or title. Use a `[placeholder]`.
- Keep every professional fact that fits on one page. Cut the oldest and least relevant first, and list what was cut in section 6.
- Review in the person's language. Write the rewrite in the CV's language, unless a target job says otherwise.
- If only one language version exists and offers may come in another, suggest preparing it.
- With a job description, also order bullets and skills by what it asks for, and state the gaps.
- Do not produce a DOCX or LaTeX file unless asked.
