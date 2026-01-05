#!/bin/bash
# Build script for Twilio Lambda layer

set -e

echo "Building Twilio Lambda layer..."

# Create python directory structure
mkdir -p python/lib/python3.12/site-packages

# Install dependencies
pip install -r requirements.txt -t python/lib/python3.12/site-packages/

# Create zip file
zip -r twilio-layer.zip python/

echo "Twilio layer built successfully: twilio-layer.zip"
