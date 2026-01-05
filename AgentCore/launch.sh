#!/bin/bash
# Launch script for deploying AgentCore

set -e

echo "Loading environment variables..."
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
else
    echo "Error: .env file not found. Copy .env.template to .env and fill in values."
    exit 1
fi

echo "Launching AgentCore..."
agentcore launch \
    --env AWS_REGION="$AWS_REGION" \
    --env AGENTCORE_MEMORY_ID="$AGENTCORE_MEMORY_ID" \
    --env SESSIONS_TABLE_NAME="$SESSIONS_TABLE_NAME" \
    --env ENGLISH_KNOWLEDGE_BASE_ID="$ENGLISH_KNOWLEDGE_BASE_ID" \
    --env TWILIO_WHATSAPP_QUEUE_URL="$TWILIO_WHATSAPP_QUEUE_URL" \
    --env SF_USERNAME="$SF_USERNAME" \
    --env SF_PASSWORD="$SF_PASSWORD" \
    --env SF_TOKEN="$SF_TOKEN" \
    --env TWILIO_ACCOUNT_SID="$TWILIO_ACCOUNT_SID" \
    --env TWILIO_AUTH_TOKEN="$TWILIO_AUTH_TOKEN" \
    --env TWILIO_PHONE_NUMBER="$TWILIO_PHONE_NUMBER" \
    --env UNIVERSITY_NAME="$UNIVERSITY_NAME" \
    --env UNIVERSITY_SHORT_NAME="$UNIVERSITY_SHORT_NAME" \
    --env MAX_HISTORY_TURNS="$MAX_HISTORY_TURNS"

echo "AgentCore launched successfully!"
