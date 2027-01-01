#!/bin/bash
# Siteyi yerelde açar. Kapatmak için bu pencerede Ctrl+C.
cd "$(dirname "$0")" || { echo "Klasöre girilemedi."; exit 1; }
if ! ls index.html >/dev/null 2>&1; then
  echo "Terminal bu klasörü okuyamıyor."
  echo "Sistem Ayarları > Gizlilik ve Güvenlik > Dosyalar ve Klasörler > Terminal > Masaüstü iznini aç, sonra tekrar dene."
  exit 1
fi
PORT=4173
while lsof -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1; do PORT=$((PORT+1)); done
URL="http://127.0.0.1:$PORT"
# Tarayıcıyı ancak sunucu cevap verince aç
( for i in $(seq 1 120); do
    if curl --noproxy '*' -fs -o /dev/null "$URL/index.html"; then echo "Site hazır: $URL"; open "$URL"; exit; fi
    sleep 0.5
  done; echo "Sunucu açılmadı. Yukarıdaki hatayı Claude'a yapıştır." ) &
echo "Sunucu başlatılıyor. Bu pencereyi kapatma."
if python3 -c '' >/dev/null 2>&1; then exec python3 -m http.server $PORT --bind 127.0.0.1
elif command -v npx >/dev/null 2>&1; then exec npx --yes serve -l tcp://127.0.0.1:$PORT .
else echo "python3 ya da Node bulunamadı."; exit 1; fi
