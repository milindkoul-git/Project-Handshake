# HandShake Manager: Orbital Data Governance Platform

HandShake Manager is a high-security, real-time registry and governance platform designed for managing international data-sharing agreements in orbital environments. It provides space agencies and private operators with a centralized command center to track compliance, monitor asset sustainability, and visualize global partner networks.

## Core Capabilities

- **Agreement Registry**: Secure lifecycle management of data-sharing protocols.
- **Compliance Intelligence**: Real-time risk scoring and automated health monitoring.
- **Sustainability Protocol**: Integrated tracking for orbital debris mitigation and hardware decommissioning.
- **Global Network Visualization**: Interactive mapping of partner nodes and active uplinks.
- **Immutable Audit Log**: Comprehensive record-keeping for all governance actions.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS, Framer Motion (for telemetry animations)
- **UI Components**: Radix UI, Lucide React
- **Database**: Neon (Serverless PostgreSQL)
- **State Management**: TanStack Query (React Query)

## Local Setup

To get the project running on your local machine, follow these steps:

### Prerequisites
- Node.js (v18 or higher)
- npm

### Quick Start
We have provided automation scripts for both Windows and Linux/macOS:

**Windows:**
Double-click `start.bat` or run it via CMD.

**Linux/macOS:**
Run `chmod +x start.sh` and then `./start.sh`.

These scripts will automatically install all dependencies and launch the development server at `http://localhost:8080`.

## Project Structure

- `/src/pages`: Core application views (Dashboard, Analytics, Network, etc.)
- `/src/components`: Modular UI elements and telemetry animations.
- `/src/hooks`: Business logic for compliance calculations and database interaction.
- `/src/lib`: Database configuration and utility functions.

---
*Confidential: For Authorized Personnel Only.*