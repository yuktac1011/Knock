#!/bin/bash
set -e

VERSION="v1.0.0"
OS=$(uname | tr '[:upper:]' '[:lower:]')
ARCH=$(uname -m)
if [ "$ARCH" = "x86_64" ]; then
    ARCH="amd64"
fi
if [ "$ARCH" = "aarch64" ]; then
    ARCH="arm64"
fi

URL="https://github.com/nulltrust/knock/releases/download/${VERSION}/knock_${VERSION}_${OS}_${ARCH}.tar.gz"

echo "Downloading Knock Proxy ${VERSION} for ${OS}/${ARCH}..."
curl -L "$URL" -o knock.tar.gz
tar -xzf knock.tar.gz

chmod +x knock
sudo mv knock /usr/local/bin/

rm knock.tar.gz

echo "Installed!"
echo "Run: knock version"
