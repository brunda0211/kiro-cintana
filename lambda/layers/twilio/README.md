# Twilio Lambda Layer

This Lambda layer provides the `twilio` library for sending WhatsApp messages via Twilio API.

## Dependencies

- twilio==9.0.4
- aiohttp==3.9.3

## Building the Layer

```bash
chmod +x build.sh
./build.sh
```

This will create `twilio-layer.zip` that can be deployed as a Lambda layer.

## Usage in Lambda Functions

Once deployed as a layer, you can import in your Lambda function:

```python
from twilio.rest import Client
```

## Manual Build (if script fails)

```bash
mkdir -p python/lib/python3.12/site-packages
pip install -r requirements.txt -t python/lib/python3.12/site-packages/
zip -r twilio-layer.zip python/
```
