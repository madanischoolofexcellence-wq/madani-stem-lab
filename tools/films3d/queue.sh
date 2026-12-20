#!/bin/bash
# one queue: wait for the running render, then render each film in turn (skips films already rendered by this queue run)
while pgrep -f "python3 render.py" >/dev/null; do sleep 10; done
for f in "$@"; do timeout 2400 python3 render.py $f > /tmp/r_$f.log 2>&1; done
echo ALLDONE > /tmp/r_queue_done
