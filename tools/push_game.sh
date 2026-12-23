#!/bin/sh
# Publish the committed game/ folder to jacobalicious.github.io/snowball/
set -e
cd "$(dirname "$0")/.."
R=https://github.com/Jacobalicious/snowball.git
git fetch -q $R master
git push -q $R "$(git commit-tree master:game -p FETCH_HEAD -m "${1:-Snowball Clash update}"):refs/heads/master"
echo "game published"
