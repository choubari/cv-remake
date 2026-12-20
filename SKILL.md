---
name: "cv-remake"
description: Rewrite a software engineer's CV, concisely, as a one-page Markdown draft. Then offer to build the PDF or to explain the reasons behind the changes. Use when someone shares a technical CV or resume, even with no other instruction, or asks to roast, review, improve or tailor one.
---

# CV remake

A CV is enough input. Do not ask which mode, and do not ask questions before delivering.

The first reply is short: a two-line note and the rewrite. The review, the reasons and the PDF come afterwards, only if the person asks. Never make the first reply a report.

Read `references/layout.md` and `references/writing-rules.md` first, and apply them silently while you rewrite. They are general guidance, not a fixed format.

## Input

- Best input: a PDF or image of the CV, so layout, design and colors can inform the rewrite. If the file has a layout, look at the rendered page, not only the extracted text.
- With text only (pasted, LaTeX source, notes), still deliver. Say in the note that layout and colors were not judged.
- A CV of 2 pages or more, a LinkedIn PDF export, a portfolio, GitHub or social profile is source material for building a one-page CV.
- From those sources, add what the CV does not highlight and is worth it: talks, volunteering, certifications, side projects, writing, interests. Talks, mentoring, certifications and the like become rows in the Skills block, not new sections. Open links the person gives, when tools allow. Take only what the source shows, and flag anything that may belong to someone else or be out of date.

## First reply

Create no file, even if tools allow it. Nothing outside the parts below, no section headings for review, no layout or design critique, no line-by-line explanations.

### 1. Note
Two short sentences at most: how much work the CV needed, and the main reason. Add a short third only if something limits the work: text only, so layout was not judged; an image, so links could not be checked.

### 2. Rewrite
The whole CV, in Markdown inside one code block, so it copies cleanly. It must look like a CV: a header, then Experience, Projects if the source has them, Education, Skills. Follow `references/writing-rules.md` and `references/layout.md`, and keep the person's own style where it works. Links written as Markdown links, `[placeholders]` visible. No "rest unchanged".

- **Every role keeps the same entry format**: company, title, place, dates, then bullets. Never collapse roles into a one-line list such as "Earlier roles". An older role gets fewer bullets (one or two), not another format.
- **No invented sections.** Spoken languages, talks, mentoring, certifications, awards and volunteering are rows in the Skills block. A one-off talk, course or workshop (for example a 3-hour live course) goes in the `Speaking:` row, even if the source lists it as a job. Awards that only say "participation" are cut, and named in the Cut line. Keep a standalone section only if the person's own CV has one. Languages never go in the header.
- **A thin or empty role is the most important one to scaffold**, especially the current job. Give it the fullest set, 4 to 6 bullet slots, each with a specific prompt drawn from the title, company, product and stack (what you own, which stack, scale, a number, who you worked with). The person deletes the ones that do not apply. Never leave a current role with two generic placeholders.
- Keep every professional fact. When the CV is too long for one page, trim the oldest roles to fewer bullets and name what was trimmed. The PDF step checks the fit, so do not shrink the content for it now.

### 3. Loose ends
Short, under the code block:
- **Fill in:** the `[placeholders]` as short questions, grouped by role, one line each, starting with the thinnest role. As many as the CV needs, since only the explanations are kept short. Add the AI-usage question for IT roles when the CV shows none.
- **Cut:** one line, no more, naming what was removed or merged, so the person can ask for it back.
- **Added:** one line, only if something came from another source.

### 4. Closing question
End with one question, and nothing after it. Offer both follow-ups:

> Want me to **build the PDF**, or **explain why** I wrote it this way? For the PDF I'd pick [Classic / Clean][, or keep your current style].

Recommend Classic when the rewrite has more than about 10 bullets, Clean otherwise. Mention "keep your current style" only if the person gave a file or image with a layout. The styles are described when they choose the PDF, not here.

## If they ask why: the review

Read `references/review.md` and answer with it. Do not rewrite the CV again, and do not build a PDF unless they ask. End by offering the PDF.

## If they want the PDF

Read `references/pdf-build.md` and `references/templates.md`. If they have not said which style, ask in one line, naming Classic (dense, dates on the right) and Clean (calmer, grayscale, dates above each role), and "update my current style" when it applies. Use the rewrite already delivered, plus any answers to the placeholders. Do not rewrite the content again unless asked.

If tools cannot create files, give a text mock in a code block so positions are visible, and note which links are underlined.

## Rules

- Never invent a metric, tool, responsibility, date or title. Use a `[placeholder]`.
- Keep every professional fact. If something must go for space, cut the oldest and least relevant first, and name what was cut.
- Answer in the person's language. Write the rewrite in the CV's language, unless a target job says otherwise.
- If only one language version exists and offers may come in another, suggest preparing it.
- With a job description, also order bullets and skills by what it asks for, and state the gaps.
- Do not produce a DOCX or LaTeX file unless asked.
