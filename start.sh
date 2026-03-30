#!/bin/bash
echo "[HandShake Manager] Initializing Orbital Uplink..."
echo ""
echo "Step 1: Downloading Dependencies..."
npm install
echo ""
echo "Step 2: Launching Localhost..."
npm run dev -- --open