# Fresh testers

Two Claudes who never saw the code use the tool in a real browser before he does. He said yes to this on
28 Dec 2026, after a tool passed its builder's own checks and still reached him broken. In the trial behind
it, fresh testers found four of the six faults he had hit; the builder's checks and code checkers mostly
passed over them. What they cannot find is a wrong idea of what he wanted, so the brief carries his words.
Trial and results: `reports/coding-tools-2026-12-28/` on branch `claude/coding-tools-research` in
ritacompany/portfolio.

## When

- The first version of any tool he will use, and any later change to how it works: controls, saving,
  layout behaviour, what a click does.
- Not for a wording or colour change, or a page he only reads. Those keep the checks above.

## How

1. Run `/code-review high` on the change and fix what is real.
2. Put a copy of the finished page in its own empty folder and serve it from there: one port for each tester,
   the same fonts he sees and none of the source. Never point a tester at his live page, where his own work is.
3. Write the brief: what the tool is for, each control in one line, what must survive a reload, and his own
   words asking for it. Leave out how it is built, what you checked and what you suspect.
4. Launch both testers together, on the main model, each with the prompt below and its own role. Judging what is
   broken is judgment work, and the trial ran on the main model; a smaller one has not been tried. A run takes
   about 15 to 25 minutes.
5. Repeat every fault they report yourself. Fix the real ones and add each to the tool's own checks, so it
   stays fixed. If a fix changed how the tool works, send one fresh tester through that part again.
6. Tell him in one line what they found and what is left. If they could not run, say so; never call a tool
   tested because your own checks passed.

Reconsider this step if he still finds a serious fault first on each of the next three tools.

## The prompt

Fill in the capitals. Everything else goes as it is.

```
You are the first person to use a tool before its owner does. You did not build it. Use it the way he would,
for about 15 minutes, and find what is broken, missing or would annoy him.

BRIEF

ROLE

Rules
- Open URL in a real browser with Playwright from Node (`require("playwright")` works from any folder; if the
  page draws on a canvas, launch chromium with args ["--use-gl=angle","--use-angle=swiftshader",
  "--enable-unsafe-swiftshader"]). Work in FOLDER. Take screenshots and look at them: your eyes matter.
- Never read the page's source or any file outside your folder. Act only as a person can: mouse, keyboard,
  window size, reload.
- After anything that changes the state of the tool, go back and check that its promises still hold,
  a reload included.
- Confirm each fault by doing it twice from a fresh page, with the site's storage cleared in between.
- Few and real: do not report taste, or slowness from this machine. No web access. Install nothing.

Finish with report.json: {"faults":[{"title":"plain words","steps":["..."],"expected":"","seen":"",
"severity":"blocks him|wrong result|annoying","confirmed_twice":true}],"tried_and_fine":["..."]} and reply
with a short summary.
```

ROLE for the tester who does his jobs:

```
First write down, in plan.md, the fifteen jobs he would come here to do, and for each what he would expect to
SEE when it is done. Then do each one with the control he would reach for first, look at the picture and judge
it against what he meant by the job, not against what the control technically does. A job he cannot do, or can
only do one item at a time, counts as a fault. Try each job on everything he can select and at two or three
window sizes.
```

ROLE for the tester who uses it in odd orders:

```
First write down, in plan.md, everything he could press, drag, type, rename, copy, group, delete, undo or
reload here, the ordinary editing around the tool's own controls included. Then do them in odd orders: undo
after switching views, delete the thing a control depends on, change something and set it back, reload
mid-way, resize the window with a panel open.
```
