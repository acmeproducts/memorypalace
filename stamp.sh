#!/bin/sh
# run before every push: gives the page, its scripts and version.json one new build id, so phones that kept an old copy notice and reload
B=$(date -u +%Y%m%d-%H%M)
sed -i -E "s/(\.js\?v=)[0-9A-Za-z-]+/\1$B/g; s/(MP_BUILD=\")[0-9A-Za-z-]+/\1$B/; s/(manifest\.webmanifest\?v=)[0-9A-Za-z-]+/\1$B/" index.html
printf '{"build":"%s"}' "$B" > version.json
echo "build $B"
