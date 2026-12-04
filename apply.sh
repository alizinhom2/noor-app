#!/bin/sh
# Noor fix kit: run from the repo root, after unzipping this kit there.
set -e
cd "$(dirname "$0")"
chmod +x gradlew 2>/dev/null || true
echo "--- kit applied ---"
for f in app/build.gradle app/src/main/AndroidManifest.xml .gitignore .github/workflows/build.yml gradlew gradle/wrapper/gradle-wrapper.jar gradle/wrapper/gradle-wrapper.properties; do
  if [ -f "$f" ]; then echo "ok   $f"; else echo "MISSING $f"; fi
done
echo "--- next ---"
echo "git add -A && git commit -m \"Play build fixes\" && git push"
