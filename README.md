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

Level 2 complete.
