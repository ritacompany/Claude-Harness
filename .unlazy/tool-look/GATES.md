# Gates: tool look, the Swipe library look becomes every tool's default

OWNS: .unlazy/tool-look/**, skills/tool-defaults/**

Scope (his words, 10 Dec 2026): "I'm talking about just the UI itself, like using the skills and making it look nice and have things work, you know, having the AI informed. So even when I'm having a simple tool created, that it's cleaner and a little bit more organized from the get-go"; "make sure that this information is updated like everywhere or like somewhere ... I need this information to be like accessible". The look is the one he picked for the Swipe library page on 8 Dec (Aspekta, title at medium, rounded, dark, a clean collapsible sidebar with no card) and the page builder reused on 9 Dec.

- [x] G1: the tool-defaults skill states the new look as the default, drops square corners and Heebo for tools, points every tool at the starter kit and at the taste library's default yes product UI rows, and cites his words
  CHECK: node .unlazy/tool-look/check-skill.mjs
  EXPECT: tool look rules current
  CWD: /home/user/Claude-Harness
  EVIDENCE: exit=0; shell=/bin/sh; cwd=/home/user/Claude-Harness; path=cc6e0ca600c4/16 entries; EXPECT=matched; output-sha256=8ff4fe667973a534c5842a20d06cc2c1a8f7ac8e05690b04d2887e077eec3923; output-bytes=24

- [x] G2: the starter page passes the tool-defaults checker at five widths
  CHECK: node .unlazy/tool-look/check-starter.mjs
  EXPECT: tool-check passed
  CWD: /home/user/Claude-Harness
  EVIDENCE: exit=0; shell=/bin/sh; cwd=/home/user/Claude-Harness; path=cc6e0ca600c4/16 entries; EXPECT=matched; output-sha256=c0ac373a0e8b390969f1cb2ddc044697f8373808cbc47f2e2fe441fe18180b49; output-bytes=63

- [x] G3: in Chromium at 1440 and 390 the starter works: left sidebar collapses and comes back, the right panel collapses and drags wider, tabs switch, a control change survives a reload, the send back box shows the values with a working copy button, every button has a hover state and none moves on hover, no script errors
  CHECK: node .unlazy/tool-look/e2e.mjs
  EXPECT: starter e2e passed
  CWD: /home/user/Claude-Harness
  EVIDENCE: exit=0; shell=/bin/sh; cwd=/home/user/Claude-Harness; path=cc6e0ca600c4/16 entries; EXPECT=matched; output-sha256=c6d6ba48a2877e56b8509181f4a0d6b6fd799bf47d63563928461223dd8d308e; output-bytes=19

- [x] G4: screenshots of the starter at 390 and 1440 looked at by eye beside the Swipe page builder; they read as the same family
  EVIDENCE: 10 Dec 2026: starter at 1440 and 390 beside the builder at 1440. Same ground, rails, tabs, segmented control, row selection fill and Aspekta. Found and fixed: at 390 the preview card ran off the right edge (grid column sized to the card), the sidebar collapse button showed on the phone where it does nothing, and the top bar squeezed Reset and Send back to 50px; now they wrap to a full row. Published at https://claude.ai/artifact/W2jC2aQozpzqUTx8aiTHex

- [x] G5: landed on main, so every cloud session reads it
  CHECK: node .unlazy/tool-look/landed.mjs
  EXPECT: tool look on origin/main
  CWD: /home/user/Claude-Harness
  EVIDENCE: exit=0; shell=/bin/sh; cwd=/home/user/Claude-Harness; path=cc6e0ca600c4/16 entries; EXPECT=matched; output-sha256=9628818b99a06c5a33c976d2ca17c3d83931fa9de3711816b25fa30aa4b021af; output-bytes=25
