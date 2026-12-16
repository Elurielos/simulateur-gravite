#!/bin/bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
RACINE="$PWD"
OUT="$RACINE/mac/build"
APP="$OUT/Simulateur de gravité.app"
ARCH="$(uname -m)"

python3 build.py

mkdir -p "$OUT"
# Ne recompile que ce qui a changé (la compilation Swift prend plusieurs minutes ; recopier la page, quelques secondes).
neuf(){ [ ! -e "$1" ] || [ "$2" -nt "$1" ] || [ "$0" -nt "$1" ]; }
if neuf "$OUT/SimulateurGravite" mac/main.swift; then
  swiftc -O -target "$ARCH-apple-macos12.0" -framework AppKit -framework WebKit \
    mac/main.swift -o "$OUT/SimulateurGravite"
fi
if neuf "$OUT/AppIcon.icns" mac/icon.swift; then
swiftc -O -target "$ARCH-apple-macos12.0" -framework AppKit \
  mac/icon.swift -o "$OUT/icon"

"$OUT/icon" "$OUT/icon1024.png"
SET="$OUT/AppIcon.iconset"
rm -rf "$SET"; mkdir -p "$SET"
for s in 16 32 128 256 512; do
  sips -z $s $s "$OUT/icon1024.png" --out "$SET/icon_${s}x${s}.png" >/dev/null
  d=$((s * 2))
  sips -z $d $d "$OUT/icon1024.png" --out "$SET/icon_${s}x${s}@2x.png" >/dev/null
done
iconutil -c icns "$SET" -o "$OUT/AppIcon.icns"
fi

rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources/web"
cp "$OUT/SimulateurGravite" "$APP/Contents/MacOS/SimulateurGravite"
cp dist/index.html "$APP/Contents/Resources/web/index.html"
cp "$OUT/AppIcon.icns" "$APP/Contents/Resources/AppIcon.icns"

cat > "$APP/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleIdentifier</key><string>local.simulateur-gravite</string>
  <key>CFBundleName</key><string>Simulateur de gravité</string>
  <key>CFBundleDisplayName</key><string>Simulateur de gravité</string>
  <key>CFBundleExecutable</key><string>SimulateurGravite</string>
  <key>CFBundleIconFile</key><string>AppIcon</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>1.0</string>
  <key>CFBundleVersion</key><string>$(date +%Y%m%d%H%M)</string>
  <key>LSMinimumSystemVersion</key><string>12.0</string>
  <key>NSHighResolutionCapable</key><true/>
  <key>NSPrincipalClass</key><string>NSApplication</string>
  <key>CFBundleDevelopmentRegion</key><string>fr</string>
  <key>LSApplicationCategoryType</key><string>public.app-category.education</string>
</dict>
</plist>
PLIST

codesign --force --deep -s - "$APP"
echo "$APP"
