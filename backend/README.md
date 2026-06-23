# ChatLLM backend

FastAPI backend using PostgreSQL, SQLAlchemy 2, Uvicorn, and Ollama.

## Local setup

1. Copy `.env.example` to `.env` and update the database and model settings.
2. Create the configured PostgreSQL database.
3. Start Ollama and make sure `OLLAMA_MODEL` is available.
4. From `backend`, run `uvicorn app.api.main:app --reload`.

Tables are created during application startup while the project is in its early stage.
Use Alembic migrations before deploying or evolving a database with real data.

Character definitions are stored as focused roleplay fields (`persona`, `scenario`,
`speaking_style`, examples, and optional advanced instructions). The backend compiles
these into a concise model prompt; clients should not construct system prompts.

Interactive API documentation is available at `/docs`. The main resources are:

- `/api/v1/characters`
- `/api/v1/conversations`
- `/api/v1/conversations/{id}/messages`
- `/api/v1/conversations/{id}/messages/regenerate`
- `/health` and `/health/ready`

Most endpoints are using id to identify the object's id.
TODO: Allow the user to use a character name instead?
