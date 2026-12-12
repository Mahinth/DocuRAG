
from fastapi import FastAPI
from app.api.retrieval import router as retrieval_router
from app.api.documents import router as documents_router
from app.api.chat import router as chat_router
from fastapi.middleware.cors import CORSMiddleware
from app.api.conversations import router as conversations_router
app = FastAPI(
    title="DocuMind API",
    description="AI-powered document question answering system",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "message": "Welcome to DocuMind!",
        "status": "Running"
    }


@app.get("/api/health")
def health():
    return {"status": "healthy"}


app.include_router(documents_router)
app.include_router(retrieval_router)
app.include_router(chat_router)
app.include_router(conversations_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)