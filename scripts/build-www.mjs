// Web アプリ本体を Capacitor 用の www/ にコピーする
import { cpSync, mkdirSync, rmSync } from 'node:fs';

const files = ['index.html', 'manifest.webmanifest', 'sw.js', 'icons'];
rmSync('www', { recursive: true, force: true });
mkdirSync('www');
for (const f of files) cpSync(f, `www/${f}`, { recursive: true });
console.log('www/ を作成しました');
