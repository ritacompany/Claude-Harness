# harness-kit-relay

The same relay `install.sh` puts on a computer, packaged as a plugin for the claude.ai account, the
one route into Cowork (plugins from the account run their hooks in Cowork; hooks in `~/.claude` do
not). It finds the project that carries the kit from the file being changed and runs that project's
kit hooks, so his words and the card arrive there too.

Not yet tried in Cowork. To try it: zip this folder, add it as a plugin on the account, open Cowork
on a folder that carries the kit, ask for a change to a workstream's file and look for the hold
that starts "Held: this is the first change". It needs node on the machine Cowork runs on.

On a computer where `install.sh` has run, the relay is already in `~/.claude/settings.json`; leave
the plugin off there or each hold shows twice (his words are still filed once).
