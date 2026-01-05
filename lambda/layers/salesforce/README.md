# Salesforce Lambda Layer

This Lambda layer provides the `simple-salesforce` library for interacting with Salesforce CRM.

## Dependencies

- simple-salesforce==1.12.6
- requests==2.31.0

## Building the Layer

```bash
chmod +x build.sh
./build.sh
```

This will create `salesforce-layer.zip` that can be deployed as a Lambda layer.

## Usage in Lambda Functions

Once deployed as a layer, you can import in your Lambda function:

```python
from simple_salesforce import Salesforce
```

## Manual Build (if script fails)

```bash
mkdir -p python/lib/python3.12/site-packages
pip install -r requirements.txt -t python/lib/python3.12/site-packages/
zip -r salesforce-layer.zip python/
```
