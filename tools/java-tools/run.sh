#!/bin/sh
# Runs a Java tool on Linux and macOS. Example: ./run.sh --list
DIR=$(cd "$(dirname "$0")" && pwd)
if [ ! -d "$DIR/out" ] || [ -n "$(find "$DIR/src" -newer "$DIR/out" -name '*.java')" ]; then
  rm -rf "$DIR/out" && mkdir "$DIR/out" || exit 1
  find "$DIR/src" -name '*.java' -exec javac -encoding UTF-8 -d "$DIR/out" {} + || { rm -rf "$DIR/out"; exit 1; }
fi
exec java -cp "$DIR/out" com.pentestops.tools.Worker "$@"
