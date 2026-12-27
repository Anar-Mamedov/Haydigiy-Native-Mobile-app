#!/usr/bin/env bash
#
# HaydiGiy CI güvenlik kapısı (mobil uygulama).
#
# Gömülü sırları ve tehlikeli komut çalıştırma desenlerini sürüm çıkmadan ÖNCE yakalar;
# bulursa eas build / eas update durur. Sır değerini loga yazmaz, yalnız dosya ve satır no gösterir.
# İncelenip güvenli bulunan satır için sona  // ci-guvenlik-izin  eklenir.
#
# eas build çalışma klasörünü yüklediği için commit'lenmemiş dosyalar da taranır (.gitignore hariç).
# Bağımsız: yalnız git ve grep kullanır, kurulum/ağ gerektirmez.

set -uo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT" || exit 1

FAIL=0
ALLOW='ci-guvenlik-izin'

LIST="$(mktemp)"
trap 'rm -f "$LIST"' EXIT
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  git ls-files -z -co --exclude-standard >"$LIST"
else
  find . \( -name node_modules -o -name .git -o -name ios -o -name android \) -prune -o -type f -print0 >"$LIST"
fi
if [ ! -s "$LIST" ]; then
  echo "❌ Taranacak dosya bulunamadı."
  exit 1
fi

# run <başlık> <ERE deseni>
run() {
  local hits
  hits="$(xargs -0 grep -nHIE -e "$2" -- <"$LIST" 2>/dev/null \
    | grep -vE '^([.]/)?(package-lock[.]json|scripts/ci/security-scan[.]sh):' \
    | grep -v "$ALLOW" | cut -d: -f1,2 || true)"
  if [ -n "$hits" ]; then
    echo "❌ $1"
    echo "$hits" | sed 's/^/   /'
    echo
    FAIL=1
  fi
}

echo "🔒 Güvenlik taraması başladı"

run "Gömülü AWS erişim anahtarı" '(AKIA|ASIA)[0-9A-Z]{16}'
run "Gömülü özel anahtar bloğu" 'BEGIN [A-Z ]*PRIVATE KEY'
run "Gömülü yapay zekâ / ödeme / depo anahtarı" \
  '(sk-ant-[A-Za-z0-9_-]{20}|sk-proj-[A-Za-z0-9_-]{20}|sk_live_[A-Za-z0-9]{16}|glpat-[A-Za-z0-9_-]{16}|gh[pousr]_[A-Za-z0-9]{30}|xox[abprs]-[A-Za-z0-9-]{16})'
run "Kabuk komutu + değişken birleştirme (RCE riski). execFile ve argüman dizisi kullan." \
  '(^|[^A-Za-z0-9_.])(exec|execSync)[[:space:]]*[(][[:space:]]*(`[^`]*[$][{]|["'"'"'][^"'"'"']*["'"'"'][[:space:]]*[+])'

ENVS="$(git ls-files 2>/dev/null | grep -E '(^|/)[.]env([.][A-Za-z0-9_-]+)*$' | grep -vE '[.](example|sample|dist|template)$' || true)"
if [ -n "$ENVS" ]; then
  echo "❌ Ayar dosyası (.env) depoda duruyor"
  echo "$ENVS" | sed 's/^/   /'
  FAIL=1
fi

if [ "$FAIL" -ne 0 ]; then
  echo "🚫 Güvenlik taraması BAŞARISIZ — sürüm durduruldu."
  exit 1
fi
echo "✅ Güvenlik taraması temiz."
