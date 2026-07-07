from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


def create_app(services=None) -> FastAPI:
    app = FastAPI(title="GrowMe API")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.state.services = services

    @app.get("/health")
    def health():
        return {"status": "ok"}

    return app


app = create_app()
