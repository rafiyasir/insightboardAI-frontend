# InsightBoard AI - Frontend (Level 1)

## Overview

This frontend allows users to:

1.  Paste a meeting transcript
2.  Send it to the backend
3.  View structured tasks and their dependencies

Level 1 focuses on a clean and simple interface.

------------------------------------------------------------------------

## Tech Stack

-   Next.js (App Router)
-   TypeScript
-   Tailwind CSS
-   Axios

------------------------------------------------------------------------

## Installation

Inside the frontend folder:

    yarn install

Create a .env.local file:

    NEXT_PUBLIC_API_URL=http://localhost:4000

------------------------------------------------------------------------

## Running Locally

    yarn dev

Open in browser:

    http://localhost:3000

------------------------------------------------------------------------

## How It Works

1.  User pastes transcript
2.  Clicks "Generate Tasks"
3.  Frontend sends transcript to backend
4.  Backend validates and returns tasks
5.  Tasks are displayed in styled cards

------------------------------------------------------------------------

## UI

Each task card shows:

-   Task ID
-   Description
-   Priority
-   Dependencies
-   Status (Valid or Blocked/Error)

Colors indicate:

-   Green → Valid
-   Red → Logical issue

------------------------------------------------------------------------

## Error Handling

If backend fails: - Error message is displayed - App does not crash

------------------------------------------------------------------------

## Level 1 Status

-   Transcript submission
-   Task rendering
-   Priority styling
-   Status indication
-   Error handling

------------------------------------------------------------------------

# InsightBoard AI - Frontend (Level 2)

## Overview

Level 2 upgrades the frontend to work with asynchronous job processing.

Instead of waiting for AI to respond, the frontend now:

1.  Creates a job
2.  Polls job status
3.  Displays results when ready

------------------------------------------------------------------------

## Frontend Flow

1.  User pastes transcript
2.  Clicks "Generate Tasks"
3.  Frontend sends POST /api/jobs
4.  Receives jobId
5.  Starts polling GET /api/jobs/:id every 3 seconds
6.  When status = completed → render graph

------------------------------------------------------------------------

## Level 2 Status

-   Async polling implemented


------------------------------------------------------------------------
# InsightBoard AI - Frontend (Level 3)

## Overview

Level 3 enhances the user experience by visualizing the task dependency
graph and enabling interactive state management.

Instead of showing tasks in a simple list, the application now renders
an interactive graph using React Flow.

This level focuses on visualization, user interaction, and client-side
state management.

------------------------------------------------------------------------

## Level 3

1.  Dependency Graph Visualization
2.  Visual distinction between task states
3.  Interactive task completion
4.  Client-side unlocking of dependent tasks
5.  No page refresh required

------------------------------------------------------------------------

## Graph Visualization

useed **React Flow** to render tasks as nodes and dependencies as
directed edges.

Each task becomes a node. Each dependency becomes an arrow (edge) from
dependency → dependent task.

This creates a left-to-right workflow.

------------------------------------------------------------------------

## Visual States

Tasks are visually categorized:

-   Green → Ready (dependencies satisfied)
-   Yellow → Waiting (dependencies not completed)
-   Red → Blocked/Error (cycle or invalid dependency detected)
-   Gray Button → Completed

A legend is displayed above the graph to explain color meanings.

------------------------------------------------------------------------

## Interactive Behavior

Each node includes a "Complete" button.

When a task is marked as completed:

1.  It updates local state (Set of completed task IDs)
2.  React re-renders the graph
3.  Dependent tasks automatically unlock if all dependencies are
    completed

All of this happens entirely on the client side.

No backend request is required.

------------------------------------------------------------------------

## State Management

Maintain a Set of completed task IDs in component state.

A task is considered "Ready" if:

All its dependencies exist in the completed set.

This ensures correct dependency flow without additional API calls.

------------------------------------------------------------------------

## Level 3 Status

-   Graph visualization implemented
-   Dependency arrows rendered
-   Task states visually distinguished
-   Interactive unlocking working
-   Clean, modern UI applied

