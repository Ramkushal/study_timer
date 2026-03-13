# Study Timer

A desktop application designed to help you manage your study sessions effectively. Built with Electron, React, and Vite.

## Features

- **Study Timer:** Track your study sessions with a focused timer.
- **Analytics:** View weekly and monthly charts of your study time.
- **Customizable:** Manage subject priorities and track time per subject.
- **Local Database:** Uses SQLite (`better-sqlite3`) to store your study data securely on your local machine.

## Tech Stack

- **Frontend:** React, Tailwind CSS, Lucide React, Zustand (State Management), Recharts (Data Visualization)
- **Desktop Environment:** Electron, Node.js
- **Database:** `better-sqlite3`
- **Build Tools:** Vite, electron-builder

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm (comes with Node.js)

### Installation

1. Clone the repository and navigate into the project directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Rebuild native dependencies (required for `better-sqlite3` in Electron):
   ```bash
   npm run rebuild
   ```

### Running Locally

To start the application in development mode (runs Vite dev server and Electron concurrently):

```bash
npm run dev
```

### Building for Production

To build the executable for your platform (Windows: NSIS installer):

```bash
npm run build
```
The output will be available in the `release` directory.
