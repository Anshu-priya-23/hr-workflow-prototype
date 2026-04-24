# HR Workflow Designer Prototype

## Setup Instructions
1. Run `npm install`
2. Run `npm run dev`

## Architecture & Design Decisions
Given the strict time constraints (built in < 3 hours), I prioritized **functional state management and core logic** over a highly granular component tree or pixel-perfect styling.

* **Canvas & Nodes:** I utilized a unified component approach for React Flow nodes, driving the UI and data purely through state updates (`node.data`). While a production app would split these into separate custom node components (`StartNode.jsx`, `TaskNode.jsx`, etc.), this centralized approach allowed for rapid prototyping of the unified data flow.
* **State Management:** I opted for React's localized state (`useState`, `useCallback`) alongside React Flow's native hooks (`useNodesState`, `useEdgesState`). Given the scope, introducing Redux or Zustand would have been premature optimization.
* **API Layer:** Instead of spinning up a separate JSON server (which complicates local setup for reviewers), I implemented a simulated async API layer (`api.js`) utilizing Promises to accurately mimic network latency and asynchronous state handling.

## What I Completed
* ✅ Interactive React Flow Canvas with Drag & Drop functionality
* ✅ Dynamic Contextual Node Configuration Panel
* ✅ Real-time data binding between config forms and canvas nodes
* ✅ Simulated asynchronous API execution and logging
* ✅ Basic validation (e.g., preventing execution without a Start Node)

## What I Would Add With More Time
* Extract each node type into distinct Custom Node components with unique UI (icons, connection point limitations).
* Implement strict graph validation (cycle detection, un-connected node warnings).
* Connect to a real backend / database for workflow persistence.