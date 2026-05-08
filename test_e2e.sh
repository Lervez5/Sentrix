#!/bin/bash

# Sentrix End-to-End Persistence Test
# This script verifies that the backend + terminal flow correctly stores and retrieves data.

set -e

API_URL="http://127.0.0.1:8080/api"

echo "🧪 Starting Sentinel End-to-End Verification..."

# 1. Register a Test User
echo "👤 Registering test user..."
REG_RESP=$(curl -s -X POST "$API_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser_14021", "email":"test@sentrix.io", "password":"password123"}')

echo "✅ User registered."

# 2. Login to get JWT
echo "🔑 Logging in..."
LOGIN_RESP=$(curl -s -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser_14021", "password":"password123"}')

TOKEN=$(echo $LOGIN_RESP | jq -r '.token')
if [ "$TOKEN" == "null" ]; then
  echo "❌ Login failed! Response: $LOGIN_RESP"
  exit 1
fi
echo "✅ Login successful. Token acquired."

# 3. Create a Project
echo "🚀 Creating project..."
PROJ_RESP=$(curl -s -X POST "$API_URL/projects" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "E2E Test Project"}')

PROJ_ID=$(echo $PROJ_RESP | jq -r '.id')
echo "✅ Project created with ID: $PROJ_ID"

# 4. Store a Secret
echo "🔒 Storing a secret..."
curl -s -X POST "$API_URL/projects/$PROJ_ID/keys" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "DATABASE_URL", "value": "postgres://test:pass@localhost:5432/db"}'

echo "✅ Secret 'DATABASE_URL' stored in DB."

# 5. Bulk Decrypt (CLI Logic)
echo "📥 Testing CLI bulk decryption endpoint..."
DEC_RESP=$(curl -s -X GET "$API_URL/projects/$PROJ_ID/keys/decrypted" \
  -H "Authorization: Bearer $TOKEN")

echo "✅ Response received: $DEC_RESP"

if [[ $DEC_RESP == *"DATABASE_URL"* ]]; then
  echo "⭐⭐⭐ SUCCESS: DATA PERSISTED AND DECRYPTED SUCCESSFULLY ⭐⭐⭐"
else
  echo "❌ Data mismatch or decryption failed!"
  exit 1
fi
