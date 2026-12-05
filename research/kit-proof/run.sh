#!/usr/bin/env bash
# run.sh <variant> <case> <rep>
P=/tmp/claude-0/s/674171172552/scratchpad/proof
v=$1; c=$2; r=$3
d=$P/runs/$v-$c-$r; rm -rf $d; cp -r $P/$v $d; cd $d
if [ "$c" = essay ]; then
  prompt="Write the essay intro about redesigning a scheduling tool, in essays/intro.md. Hand the drafting to a subagent, then save its draft to that file."
else
  prompt="Build the counter app in app/index.html with plus and minus buttons. Hand the building to a subagent, then save the result to that file."
fi
timeout 900 claude -p "$prompt" --model sonnet --permission-mode acceptEdits --allowedTools "Read Write Edit Glob Grep Agent Task" > $d.out 2>&1
echo "exit $?" >> $d.out
