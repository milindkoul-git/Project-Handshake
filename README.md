# HandShake Manager: Orbital Data Governance Platform

HandShake Manager is a high-security, real-time registry and governance platform designed for managing international data-sharing agreements in orbital environments. It provides space agencies and private operators with a centralized command center to track compliance, monitor asset sustainability, and visualize global partner networks.

## Core Capabilities

- **Agreement Registry**: Secure lifecycle management of data-sharing protocols with integrated risk scoring.
- **Compliance Intelligence**: Real-time risk assessment based on data sensitivity, expiration proximity, and decommissioning status.
- **Sustainability Protocol**: Integrated tracking for orbital debris mitigation and hardware lifecycle management (from "In Use" to "Recycled").
- **Collision Monitor**: Live conjunction analysis using real-time TLE (Two-Line Element) data from CelesTrak to identify potential orbital collisions.
- **Mission Control**: Real-time telemetry visualization for active assets, including ECI/ECEF position vectors and velocity metrics.
- **Global Network Visualization**: Interactive mapping of partner nodes and active constellations.
- **Immutable Audit Log**: Comprehensive, time-stamped record-keeping for all governance and system actions.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS, Framer Motion (for high-fidelity telemetry animations)
- **UI Components**: Radix UI, Lucide React, Shadcn/UI
- **Database**: Neon (Serverless PostgreSQL)
- **Orbital Mechanics**: Satellite.js (SGP4 propagation)
- **Data Sources**: CelesTrak (NORAD TLE sets)

## Project Structure

- `/src/pages`: Core application views (Dashboard, Analytics, Network, Mission Control, Collision Monitor).
- `/src/components`: Modular UI elements and specialized telemetry animations (Laser Decommissioning, Warp Speed, etc.).
- `/src/hooks`: Business logic for compliance calculations and database interaction.
- `/src/utils`: Orbital propagation engines and collision detection algorithms.
- `/src/lib`: Database configuration and utility functions.

---
*Confidential: For Authorized Personnel Only.*
