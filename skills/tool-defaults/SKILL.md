---
name: tool-defaults
description: Chadwick's standing defaults for any tool, page or interface Claude builds for him, written from 2,956 of his own quotes (Mar to Dec 2026). Load before building or changing an option set, review or decision board, design canvas, editor, tuner, playground, prototype, dashboard or tracker, deck, explainer, reading page, handoff page or small web tool for him, in any project. It sets the baseline every tool meets (collapsible sidebars, fully responsive, his dark rounded Aspekta look, autosave and hand back, plain labels), hands over a starter kit every tool is built from and routes to one short file per tool type. Not for Mondai product screens, which follow mondai-design.
---

# Tool defaults

He has explained these preferences to many sessions; this skill means he never has to again. Every
rule cites the ids of his own words in `evidence/EVIDENCE.md`; read a quote when a rule is unclear
or two rules seem to pull apart.

## How to use

1. Name the tool type in one line and open its file. A tool that mixes types opens each.
   - Option sets, alternatives, variations: `references/options.md`
   - Review boards, decision boards, quizzes, handoff and leadership boards: `references/boards.md`
   - Design canvases and comment boards: `references/canvases.md`
   - Editors, tuners, playgrounds, labs, mixers: `references/editors.md`
   - Prototypes, websites, effects and motion: `references/prototypes.md`
   - Explainers, decks, documents, guides, research pages: `references/reading.md`
   - Dashboards, trackers, status pages: `references/dashboards.md`
2. Write the running list of everything he asked for, his asides included, before building. It is
   the acceptance test.
3. Start from the starter kit in `starter/` (see Starter below), even for a one screen tool: keep its
   chrome, replace its content. Never restyle the chrome from scratch.
4. Read the taste library index (ritacompany/swipe `taste/INDEX.md`, through the taste skill or the
   repo) and apply every default yes row whose surfaces include product-ui and whose condition holds
   in this tool. Open only those entries. Note each one you applied.
5. Build to the baseline below plus the type file.
6. Run the check in "Before he sees it". Only then send it.
(E2956)

Choose the tool type and the tech yourself and say why in one line; do not ask him to choose.
Where a project's own skill is more specific (mondai-design for Mondai screens, the portfolio
rules for case studies), that skill wins for its own work.

## Baseline: every tool

Layout and shell
- Build it fully responsive without being asked: content fills and hugs its box at every width and
  nothing spills out. Checked at phone, tablet, laptop and wide desktop, with no sideways page
  scroll. He has said this many times and should never have to ask.
  (E2190, E2069, E0070, E0957, E2055, E2845, E2493, E2529)
- When the layout adapts to a narrower width, rebalance it so it still looks designed; do not just
  stack or stretch what was there. (E0498, E0499, E1257, E2426, E2525)
- Any sidebar, side panel or top control bar collapses: a toggle on or beside it hides it to a slim
  rail or out of the way and the main area takes the room. Every side panel can also be dragged
  wider or narrower. (E2190, E0052, E1638, E1448, E2581, E2778, E2936)
- Cap content at a max width on large screens and centre it; reading text sits in a column near
  normal line length. (E0142, E0342, E1047, E1766, E2243, E2733)
- Containers fill their parent and wrap their contents. No scroll box inside the page and no blank
  band at the bottom, unless it is a long list beside a detail area. (E0211, E0593, E2055, E2095, E1351)
- Tabs and viewer navigation sit in a bar across the top; never an info dock at the bottom. Tool
  controls may sit in a right sidebar. (E0303, E0659, E1584, E1448)
- No scrolling to reach a control or the thing under review; arrows and keyboard keys move through
  items. Bars that hold controls stick to the top. (E2017, E1638, E2252, E2579, E2454)

Look
- His tools share one look, the one he picked for the Swipe library page on 8 Dec and the page
  builder reused: dark, neutral and quiet, Aspekta (titles at medium, nothing heavier than 600),
  rounded corners that step down when nested, translucent lines and fills, each raised surface a
  step lighter than the ground, no shadows except on menus and dialogs. No accent colour: selection
  is a lighter fill with white text at the same weight, never an orange or green button. Sidebar
  rows sit clean with no card around them. Mono only inside content that shows code or data, never
  in the chrome. No product green, nothing that reads as a call to action and nothing in the chrome
  competing with the work. The tokens and parts are in `starter/tool.css`.
  (E2953, E2954, E2955, E2956, E1127, E1585, E2157, E1434, E2022, E2198, E2920, E2483)
- In his tools, no bright white blocks, fills or panels: white is for text, and surfaces use dark
  greys with a light stroke. (E2206, E2591, E2593, E2859, E2592)
- Every label and line is easy to read: nothing tiny or thin and no text that blends into a grey
  ground. (E0188, E0265, E0411, E1130, E1280)
- Basic craft everywhere: on a grid, aligned, related things grouped by tighter spacing, no random
  gaps or overlaps. (E0497, E1183, E0175, E2266, E2854, E2916)
- No default AI look: no two column split by habit, no AI purple, no coloured accent line on a
  panel edge. Be creative with the space.
  (E1925, E2216, E2701, E2703, E2254, E2255, E2931)
- Layout grids, guides and annotation overlays are off in anything he reviews.
  (E2221, E2225, E2531, E2658, E2659)
- Use the full web toolkit the job needs (scripts, CSS motion, canvas, libraries); never a
  deliberately plain static page. (E0012, E0013, E0387, E2741)

Words
- Every option, screen, control and question says plainly what it is and where it sits. Name
  things; never "image 1", a bare number or an unexplained mark.
  (E0020, E0217, E0941, E1347, E2240, E2513, E2288)
- Cut text to what changes what he does, in bullets or visuals.
  (E0635, E0779, E1057, E1533, E2249, E2273, E2903)
- No jargon or internal codes without a plain word beside them.
  (E0826, E0923, E2118, E1678, E2242, E2667, E2585)
- Sentence case, no em or en dashes, no Oxford commas, in the tool as in chat. (E1933, E0034, E0065, E0524)

Content
- When the tool shows his work, pull the current version with its exact values, components and
  behaviour at true scale; never approximate it or swap in another system.
  (E0072, E0096, E0075, E0163, E2141, E1728, E2337, E2542, E2284)
- Fill it with real content from the source in a realistic spread of lengths and volumes; no lorem,
  no repeated filler. (E0337, E0926, E0077, E0297)

Behaviour
- Every tab, control, hover, state and transition someone would try actually works.
  (E0038, E0221, E0019, E2418)
- Everything clickable has a hover and pressed state; nothing else looks clickable; a hover changes
  colour only and never moves or reflows text. (E0186, E1321, E1318, E1475, E2138, E0558, E2574)
- It saves on its own, so leaving and coming back loses nothing. Picks, notes and values go back to
  the session through one obvious finish or send, without him having to tell the chat.
  (E2031, E2030, E2034, E1657, E1576, E2027, E2559, E2670)
- Anything he will paste elsewhere (values, prompts, copy) has a copy button or sits in a plain
  code box. A prompt for another chat goes in the reply itself as one plain box, never a file.
  (E0354, E0781, E1850, E2472, E2586, E2345)

Scope
- Build the smallest thing that does the job today: no extra steps, features or plans he did not
  ask for, and no button or icon that repeats what is already on screen.
  (E0416, E0591, E0656, E1580, E2009, E2477, E2817, E2923)
- Free libraries and what he already has; never route a build through paid software or an account
  he lacks. (E0319, E1556, E2112)
- On a fix, change only what he named and carry every settled decision forward; no rejected idea
  comes back. (E1666, E2103, E0173, E1341, E2393, E2575, E2645, E2944)
- On a new exploration round, change boldly; never return a lightly reworked last round.
  If his feedback changes a drawing, redraw it; never resend it with a new caption.
  (E1896, E0722, E2852, E2898, E2530)
- Do every setup step yourself; the tool works without him editing config or running anything.
  (E0730, E1554, E1858, E2718, E2735, E2933)

## Starter

`starter/` holds the look and the behaviour every tool starts from, so a simple tool is clean and
organised from the first version (E2956):

- `tool.css`: the tokens (ground, surfaces, lines, fills, text, radii, five type sizes) and the
  parts: icon, ghost, solid and toolbar buttons, segmented control, sidebar rows, rails, the right
  panel with tabs and a drag grip, folding control groups, Figma style number fields, colour fields
  with hex, switches, cards, menus, the send back dialog, and the laptop and phone layouts.
- `tool.js`: `Tool.store` (autosave to localStorage), `Tool.shell` (sides collapse to rails, the
  right panel drags wider, both remembered), `Tool.tabs`, `Tool.numbers` (drag a label to scrub),
  `Tool.bind` and `Tool.send` (the values as plain text with a copy button).
- `starter.html`: a working tool built from both; copy it and replace the items and the drawing.
- `inline.mjs`: `node <skill-dir>/starter/inline.mjs tool.html out.html` makes one self-contained
  file with the fonts embedded; publish that file and run the checker on it.
- `fonts/`: Aspekta 400, 500 and 600 under the SIL Open Font License.
- The starter as he sees it, live: https://claude.ai/artifact/W2jC2aQozpzqUTx8aiTHex

A project with its own look for a page (a brochure, a case study, his portfolio) keeps that look in
the content area; the chrome around it stays the starter's.

## Delivery

- Send one link that opens the live working page in his browser (not an app), in the same reply as
  the build. Never only a file path, raw HTML or a description.
  (E1521, E1651, E0004, E0085, E2802, E2915, E2451)
- Show, don't describe: an idea, state or style under discussion gets rendered, not explained. A
  copy only ask, or a fix he already agreed, needs no page.
  (E0036, E0067, E0100, E0279, E1876, E2373, E2654, E2269)
- Before he approves a visual change, show before and after side by side as images in the reply
  or on the page; never a link to go and look in Figma. (E2370, E2635, E2856, E2639)
- Show only the area that changes, cropped close enough that the difference is plain; never a
  whole page or a redesigned screen to show one part. (E2771, E2874, E2875, E2927)
- Keep one current version of each tool at one link and say which it is.
  (E1469, E1708, E2040, E2646, E2879, E2258)
- Give every new standalone tool a card in his Toolbox, the one page where he finds the tools he has had built, as soon as it has a link,
  and update its card when the tool moves to a new version: `tools/toolbox/README.md` in ritacompany/swipe has the
  steps. A tool with no card is a tool he loses. (Chadwick, 1 Jan 2027: "I hate that they get lost".)
  A feature of something he already has, such as the Swipe editor, is built into that thing and gets no card and no page of
  its own. When he names where it goes, build it there. (2 Jan 2027: "It's not for things like this".)
- Design exploration happens on a canvas or page in Claude Code; his pick, and work he asks for
  there, goes where he names (Figma or Framer).
  (E1096, E1408, E1444, E2147, E1979, E2158, E1526, E2191, E2200, E2310)
- Save a tool he will reuse into the project repo, not only the chat. (E1546, E1657)
- Documents for other people go out as a downloadable PDF in the white house style; pages he
  reviews himself stay live and dark. (E1049, E0804, E0318, E0777, E2157)

## Before he sees it

- Open it in a real browser and click every tab, control and state at phone and desktop width.
  Run the checker and fix what it reports:
  `node <skill-dir>/scripts/tool-check.mjs <file.html or url>`, on the inlined file when the tool
  is built from the starter.
  (E0019, E0088, E0194, E0301, E1994, E0957, E1823, E2438, E2648)
- Look at the screenshots the checker saves and compare them with his reference; judge what you
  see, not the code. (E1380, E1398, E1512, E2745, E2829, E2641)
- Run the "How to check it" line of every taste entry applied in step 4 and fix what fails.
  (E2956)
- Have two fresh testers use it in a real browser, after a code review, whenever it is new or how it
  works has changed: `references/fresh-testers.md`. Your own checks passing does not replace them.
- Tick every item on the running list; build anything missing.
  (E0049, E0517, E0562, E1993, E2116, E2153, E2625, E2755, E2886)
- End by saying in one line what is finished and whether anything is left that is ours to do.
  (E1809, E1848, E1855)

The checker covers what a script can see: sideways scroll and spill at five widths, a sidebar
without a working collapse, inner scroll boxes, tiny text, a light page where dark is the default,
controls with nothing saving them, dashes and Oxford commas in visible text, a missing title and
script errors. A tag on an element opts it out when the reason is real: `data-scroll-ok` on a long
list beside a detail area, `data-theme-ok` on a page meant to be light (a PDF style document).
Everything else above is judgment, so the list and the screenshots still decide.

## What is not here

- Mondai product screens: mondai-design and the Mondai kit.
- How he works with Claude in general (deciding, questions, usage, handoffs): the CLAUDE.md files.
