from fastapi import FastAPI
from pydantic import BaseModel
from dotenv import load_dotenv
import os

load_dotenv()

app = FastAPI(title="BALOCHI AI")


@app.get("/")
def home():
    return {
        "message": "BALOCHI AI is running!",
        "language": "Balochi"
    }


class ChatRequest(BaseModel):
    message: str


@app.post("/chat")
def chat(request: ChatRequest):
    return {
        "message": request.message,
        "response": "BALOCHI AI received your message!"
    }