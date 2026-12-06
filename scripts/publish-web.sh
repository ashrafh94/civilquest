#!/bin/sh
# Copies the website files (student app, portal, courses, policies) into the Convironment site,
# which serves them at https://convironment.com/civilquest/.
# Usage: scripts/publish-web.sh /path/to/convironment.github.io   then commit and push that repo.
set -e
SRC=$(cd "$(dirname "$0")/.." && pwd); DEST="$1/civilquest"
[ -n "$1" ] && [ -f "$1/CNAME" ] || { echo "Give the path to a clone of convironment/convironment.github.io"; exit 1; }
rm -rf "$DEST"; mkdir -p "$DEST/courses"
for f in index.html portal.html app.js portal.js custom-course.js config.js styles.css sw.js manifest.webmanifest privacy.html terms.html \
         icon-192.png icon-512.png icon-maskable-512.png apple-touch-icon.png; do cp "$SRC/$f" "$DEST/"; done
cp "$SRC"/courses/*.js "$DEST/courses/"
echo "Copied to $DEST"
