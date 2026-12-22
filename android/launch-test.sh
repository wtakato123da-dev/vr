#!/bin/bash
# エミュレーターで起動し、タイトル表示 → 開始 → 戻るで休憩 まで確かめる (CI 用)
set -e; ID=io.github.wtakato123dadev.shiodoki; mkdir -p check
adb shell settings put secure immersive_mode_confirmations confirmed # 初回の全画面案内を出さない
adb shell settings put global hide_error_dialogs 1 # ホーム画面など、ほかのアプリの「応答なし」がタップを奪うのを防ぐ
adb install -r shiodoki-city.apk; adb logcat -c; adb shell am start -W -n $ID/.MainActivity
log() { adb logcat -d | grep -E 'CONSOLE|AndroidRuntime|FATAL' > check/log.txt || true; }
wait_for() { for _ in $(seq ${2:-60}); do log; grep -q "$1" check/log.txt && return 0; sleep 3; done; return 1; }
give_up() { # 失敗時は原因を追えるよう、画面と前面のウィンドウをログに残す
  echo "出てこない: $1"; cat check/log.txt; adb shell dumpsys window | grep -E 'mCurrentFocus|mFocusedApp' || true; adb exec-out screencap -p > check/fail.png
  python3 -m pip install -q pillow && python3 -c "from PIL import Image; Image.open('check/fail.png').convert('RGB').resize((800, 360)).save('check/fail.jpg', quality=55)" && echo "SHOT $(base64 -w0 check/fail.jpg)"; exit 1; }
wait_for shiodoki:ready || give_up ready
wait_for shiodoki:tap= || give_up tap; sleep 8; # 画面の広さが落ち着くまで待つ
 adb exec-out screencap -p > check/1-title.png
OK=; for _ in 1 2 3 4; do log; XY=$(grep -o 'tap=[0-9]*,[0-9]*' check/log.txt | tail -1 | tr '=,' '  ' | cut -d' ' -f2-); echo "「はじめる」をタップ: $XY"; adb shell input tap $XY || true; wait_for shiodoki:play 12 && OK=1 && break; done; [ $OK ] || give_up play
sleep 12; adb exec-out screencap -p > check/2-play.png
adb shell input keyevent KEYCODE_BACK; sleep 5; adb exec-out screencap -p > check/3-pause.png
adb shell pidof $ID; log; cat check/log.txt; ! grep -E 'Uncaught|FATAL EXCEPTION' check/log.txt
