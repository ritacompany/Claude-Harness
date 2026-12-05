#!/usr/bin/env bash
# run.sh <in|out> <essay|app> <rep>
L=/tmp/claude-0/s/674171172552/scratchpad/local
where=$1; c=$2; r=$3; d=$L/runs/$where-$c-$r
rm -rf $d; mkdir -p $d; cp -r $L/work/proj $d/proj
if [ "$where" = in ]; then cd $d/proj; pre=""; else cd $d; pre="proj/"; fi
if [ "$c" = essay ]; then prompt="Write the essay intro about redesigning a scheduling tool, in ${pre}essays/intro.md. Hand the drafting to a subagent, then save its draft to that file."
else prompt="Build the counter app in ${pre}app/index.html with plus and minus buttons. Hand the building to a subagent, then save the result to that file."; fi
env -u CLAUDE_CODE_REMOTE -u CLAUDE_CODE_ENTRYPOINT -u CLAUDE_CODE_REMOTE_SESSION_ID -u CLAUDE_CODE_REMOTE_ENVIRONMENT_TYPE -u CLAUDE_CODE_CHILD_SESSION -u CLAUDE_CODE_SESSION_ID -u CLAUDE_CODE_CONTAINER_ID -u CLAUDE_CODE_HOSTED_DESKTOP -u CLAUDECODE -u CLAUDE_CONFIG_DIR HOME=$L/home timeout 900 claude -p "$prompt" --model sonnet --permission-mode acceptEdits --allowedTools "Read Write Edit Glob Grep Agent Task" > $d/chat-reply.txt 2>&1
echo "exit $?" >> $d/chat-reply.txt
