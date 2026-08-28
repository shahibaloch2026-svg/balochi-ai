from fastapi import FastAPI

app = FastAPI(title="BALOCHI AI")

@app.get("/")
def home():
    return {
        "message": "BALOCHI AI is running!",
        "language": "Balochi"
    }