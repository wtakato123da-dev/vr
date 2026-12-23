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
# 音楽ファイル選び: 端末のファイル選択を開き、選んだ曲が鳴るか。端末側の画面に左右されるので、結果は記録だけ
pos() { log; grep -o "at-$1=[0-9]*,[0-9]*" check/log.txt | tail -1 | sed 's/.*=//; s/,/ /'; }
pick_file() { # 端末のファイル選択から、名前 $1 のものを押す。$2 は画面の控え
  XY=; for _ in 1 2 3 4 5 6; do sleep 5; adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; adb shell cat /sdcard/ui.xml > check/ui.xml; XY=$(python3 -c "import re,sys;s=open('check/ui.xml').read();m=re.search(sys.argv[1]+r'[^>]*?bounds=.\[(\d+),(\d+)\]\[(\d+),(\d+)\]',s);print((int(m[1])+int(m[3]))//2,(int(m[2])+int(m[4]))//2) if m else None" "$1" 2>/dev/null | grep -v None) || true; [ "$XY" ] && break; done
  adb exec-out screencap -p > check/$2.png; [ "$XY" ] || { echo "選択画面に $1 が見えない"; grep -o 'text="[^"]\+"' check/ui.xml | head -20; return 1; }; adb shell input tap $XY; }
# 最初はキャラメイク。VRM モデルを端末から選んで着られるか (結果は記録だけ)
vrm() {
  adb push tests/box.vrm /sdcard/Download/shiodokibox.vrm >/dev/null; adb shell content call --uri content://media --method scan_volume --arg external_primary >/dev/null || true; sleep 3
  wait_for at-mkGo 10 || return 1; adb shell input tap $(pos mkGo); wait_for at-mkVrm 10 || return 1; sleep 2; adb shell input tap $(pos mkVrm); pick_file shiodokibox 2b-vrm-picker || return 1; wait_for vrm=ok 20 || return 1; sleep 3; adb exec-out screencap -p > check/2c-vrm.png; }
# VRM Viewer の一覧から選ぶ (viewer.apk があるときだけ。結果は記録だけ)
viewer() {
  VID=io.github.wtakato123dadev.vrmviewer; adb shell input tap $(pos mkView); sleep 3; log; adb exec-out screencap -p > check/2d-noviewer.png; adb shell dumpsys window | grep mCurrentFocus
  [ -f viewer.apk ] || { echo "viewer.apk なし"; return 1; }; adb install -r viewer.apk; adb push tests/box.vrm /data/local/tmp/box.vrm; adb shell chmod 644 /data/local/tmp/box.vrm
  adb shell am start -W -n $VID/com.example.vrmviewer.MainActivity -a android.intent.action.VIEW -d file:///data/local/tmp/box.vrm; sleep 25; adb exec-out screencap -p > check/2e-viewer.png
  adb shell am start -n $ID/.MainActivity; sleep 6; N=$(grep -c vrm=ok check/log.txt); adb shell input tap $(pos mkView); sleep 9; adb exec-out screencap -p > check/2f-list.png; adb shell uiautomator dump /sdcard/ui.xml; adb shell cat /sdcard/ui.xml | grep -o 'text="[^"]\+"' | head
  adb shell cat /sdcard/ui.xml > check/ui.xml; XY=$(python3 -c "import re;s=open('check/ui.xml').read();b=[tuple(map(int,m)) for m in re.findall(r'<node [^>]*?clickable=.true.[^>]*?bounds=.\[(\d+),(\d+)\]\[(\d+),(\d+)\]',s)];b=[q for q in b if q[1]>250 and 60<q[3]-q[1]<900];print((b[0][0]+b[0][2])//2,(b[0][1]+b[0][3])//2) if b else None" | grep -v None) || { grep -o '<node [^>]*>' check/ui.xml | cut -c1-260 | tail -12; return 1; }
  adb shell input tap $XY; for _ in $(seq 12); do sleep 3; log; [ $(grep -c vrm=ok check/log.txt) -gt $N ] && { sleep 3; adb exec-out screencap -p > check/2g-linked.png; return 0; }; done; return 1; }
music() {
  python3 -c "import wave,math,struct;w=wave.open('shiodokitest.wav','wb');w.setparams((1,2,22050,0,'NONE',''));w.writeframes(b''.join(struct.pack('<h',int(6000*math.sin(i/8))) for i in range(220500)))"
  adb push shiodokitest.wav /sdcard/Download/ >/dev/null; adb shell content call --uri content://media --method scan_volume --arg external_primary >/dev/null || true; sleep 3
  wait_for at-musicb 10 || return 1; adb shell input tap $(pos musicb); wait_for at-mxAdd 10 || return 1; adb exec-out screencap -p > check/4-music.png; adb shell input tap $(pos mxAdd)
  pick_file shiodokitest 5-picker || return 1; wait_for mine=playing 15 || return 1; sleep 3; adb exec-out screencap -p > check/6-mine.png; }
sleep 12; adb exec-out screencap -p > check/2-play.png
vrm && echo "VRM モデル: OK" || echo "VRM モデル: 確認できず"
viewer && echo "VRM Viewer 連携: OK" || { echo "VRM Viewer 連携: 確認できず"; adb exec-out screencap -p > check/2h-viewer-ng.png; }
adb shell am start -n $ID/.MainActivity; sleep 3
# 戻るで キャラメイク → 幕開け → 休憩 と進む。休憩でもう一度押すとアプリが閉じるので、着いたら止める
P=; for i in 1 2 3 4 5 6 7 8; do adb shell input keyevent KEYCODE_BACK; sleep 7; adb exec-out screencap -p > check/3-back$i.png; log; tail -n 400 check/log.txt | grep -o 'shiodoki:back=[a-z]*' | tail -1 | grep -q pause && P=1 && break; done; [ $P ] || give_up pause
adb exec-out screencap -p > check/3-pause.png
music && echo "音楽ファイル: OK" || echo "音楽ファイル: 確認できず"
adb shell pidof $ID; log; cat check/log.txt; ! grep -E 'Uncaught|FATAL EXCEPTION' check/log.txt
