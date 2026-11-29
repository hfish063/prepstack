from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.exception_handler import register_exception_handlers
from app.config import get_settings
from app.lifespan import lifespan
from app import api
from app.logging import configure_logging

app = FastAPI(lifespan=lifespan)
register_exception_handlers(app)
app.include_router(api.router)

origins = [get_settings().FRONTEND_URL]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

configure_logging()
