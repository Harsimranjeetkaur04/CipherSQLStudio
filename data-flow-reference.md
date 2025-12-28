# Data-Flow Diagram 
> The diagram was manually conceptualized and drawn by me to reflect the real backend execution flow, and later documented in Mermaid for clarity.

```mermaid
sequenceDiagram
    participant User
    participant Frontend (React)
    participant Backend (Express)
    participant MongoDB
    participant Postgres (Sandbox)
    participant LLM Service

    User->>Frontend: Clicks "Execute Query"
    Frontend->>Backend: POST /api/execute { assignmentId, query }
    
    Backend->>MongoDB: Find Assignment (get defaultSchemaName)
    MongoDB-->>Backend: Return Assignment Details

    Backend->>Postgres: Connect & SET search_path TO schema_x
    Backend->>Postgres: BEGIN Transaction
    Backend->>Postgres: Execute User Query
    Postgres-->>Backend: Return Rows or Error
    Backend->>Postgres: ROLLBACK (Cleanup)
    
    Backend-->>Frontend: Return JSON { results: [...] }
    Frontend-->>User: Display Results Table
```

## Logic Flow
1. **User Action**: User types SQL and clicks run.
2. **API Call**: Frontend sends the query and internal assignment ID.
3. **Context Lookup**: Backend checks Mongo to know which "Schema" (Sandboxed room) this assignment belongs to.
4. **Isolation**: Backend tells Postgres "Only look at Schema X" (`SET search_path`).
5. **Execution**: Query runs.
6. **Safety**: Transaction is rolled back so the user doesn't permanently delete data.
7. **Response**: Data is sent back to UI.
