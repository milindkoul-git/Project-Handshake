#!/bin/bash

echo "=========================================="
echo "  HANDSHAKE MANAGER: STARTUP SEQUENCE"
echo "=========================================="

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "[SYSTEM] node_modules not found. Initiating dependency sync..."
    npm install --legacy-peer-deps
    if [ $? -ne 0 ]; then
        echo "[ERROR] Dependency sync failed. Please check your internet connection."
        exit 1
    fi
fi

echo "[SYSTEM] Launching Orbital Command Center..."
npm run dev