#!/bin/bash
# エミュレーターで起動し、タイトル表示 → 開始 → 戻るで休憩 まで確かめる (CI 用)
set -e; ID=io.github.wtakato123dadev.shiodoki; mkdir -p check
adb install -r shiodoki-city.apk; adb logcat -c; adb shell am start -W -n $ID/.MainActivity
log() { adb logcat -d | grep -E 'CONSOLE|AndroidRuntime|FATAL' > check/log.txt || true; }
wait_for() { for _ in $(seq 60); do log; grep -q "$1" check/log.txt && return 0; sleep 3; done; cat check/log.txt; adb exec-out screencap -p > check/fail.png; echo "出てこない: $1"; exit 1; }
wait_for shiodoki:ready; sleep 4; adb exec-out screencap -p > check/1-title.png
XY=$(grep -o 'tap=[0-9]*,[0-9]*' check/log.txt | tail -1 | tr '=,' '  ' | cut -d' ' -f2-); echo "「はじめる」をタップ: $XY"
adb shell input tap $XY
wait_for shiodoki:play; sleep 12; adb exec-out screencap -p > check/2-play.png
adb shell input keyevent KEYCODE_BACK; sleep 5; adb exec-out screencap -p > check/3-pause.png
adb shell pidof $ID; log; cat check/log.txt; ! grep -E 'Uncaught|FATAL EXCEPTION' check/log.txt
