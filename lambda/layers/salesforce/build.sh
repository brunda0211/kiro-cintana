#!/bin/bash
# Build script for Salesforce Lambda layer

set -e

echo "Building Salesforce Lambda layer..."

# Create python directory structure
mkdir -p python/lib/python3.12/site-packages

# Install dependencies
pip install -r requirements.txt -t python/lib/python3.12/site-packages/

# Create zip file
zip -r salesforce-layer.zip python/

echo "Salesforce layer built successfully: salesforce-layer.zip"
