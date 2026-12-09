#!/bin/sh
cd "$(dirname "$0")/.." && git add -A data.js images tools/bills.json tools/add.py tools/push.sh .gitignore && \
git -c user.name=dentoartdev -c user.email=dentoartdev@users.noreply.github.com commit -q -m "${1:-Add bills}

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git push -q && echo pushed
