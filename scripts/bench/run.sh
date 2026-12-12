#!/bin/bash
set -e
cd "$(dirname "$0")"; mkdir -p out
name=$1; shift
pid=$(lsof -ti tcp:3100 -sTCP:LISTEN | head -1)
( while true; do ps -o %cpu=,rss= -p "$pid" >> "out/ps-$name.txt" || break; sleep 2; done ) & mon=$!
node --max-old-space-size=4096 players.mjs "$@" > "out/r-$name.json" 2> "out/log-$name.txt"
kill $mon
awk '{c+=$1; if($1>mc)mc=$1; if($2>mr)mr=$2; n++} END {printf "cpu_tb=%.0f%% cpu_max=%.0f%% rss_max=%.0fMB\n", c/n, mc, mr/1024}' "out/ps-$name.txt" > "out/r-$name.json.txt"
node -e 'const r=require("./out/r-'"$name"'.json");console.log(r.N,"người", r.lessons,"bài | lệnh kho/bài",r.cmdsPerLesson,"| byte/bài",r.bytesPerLesson,"| gọi/bài",r.callsPerLesson,"| lỗi%",r.errorRate,"| scan",r.kv.cmds.scan??0)'
cat "out/r-$name.json.txt"
