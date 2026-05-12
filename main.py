import os
import base64
from fastapi import FastAPI, Form, File, UploadFile
from typing import Optional
from pydantic import BaseModel
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage, SystemMessage
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

# Load environment variables (e.g., GEMINI_API_KEY)
load_dotenv()

app = FastAPI(title="AI Multi-Tool Insight API", version="0.1.0")

# Serve frontend static files
if os.path.exists("static"):
    app.mount("/static", StaticFiles(directory="static"), name="static")

# Serve sounds directory
if os.path.exists("sounds"):
    app.mount("/sounds", StaticFiles(directory="sounds"), name="sounds")

# Serve logo directory
if os.path.exists("logo"):
    app.mount("/logo", StaticFiles(directory="logo"), name="logo")

@app.get("/favicon.ico", include_in_schema=False)
async def favicon():
    return FileResponse("logo/favicon_io/favicon.ico")

# Initialize Google Gemini model via LangChain
gemini_api_key = os.getenv("GEMINI_API_KEY")
llm = ChatGoogleGenerativeAI(
    api_key=gemini_api_key,
    model="gemini-flash-latest"
)

class ChatRequest(BaseModel):
    message: str

@app.get("/")
def read_root():
    # Jeśli plik index.html istnieje, serwuj go użytkownikowi
    if os.path.exists("static/index.html"):
        return FileResponse("static/index.html")
    return {"message": "Welcome to the AI Multi-Tool Insight API!"}

@app.post("/chat/")
async def chat_endpoint(
    message: str = Form(...),
    file: Optional[UploadFile] = File(None),
    system_prompt: Optional[str] = Form(None)
):
    """
    Endpoint obsługujący wiadomości tekstowe, załączniki oraz instrukcje systemowe.
    """
    if not os.getenv("GEMINI_API_KEY"):
        return {"error": "Missing valid GEMINI_API_KEY in the .env file"}
        
    try:
        content = []
        messages_to_invoke = []

        # If there is a system prompt, add it to the beginning
        if system_prompt:
            messages_to_invoke.append(SystemMessage(content=system_prompt))
        
        # 1. Add message text
        content.append({"type": "text", "text": message})
        
        # 2. Attachment handling (if exists)
        if file:
            file_bytes = await file.read()
            content_type = file.content_type
            
            if content_type.startswith("image/"):
                # Sending image as base64 (multimodal)
                image_data = base64.b64encode(file_bytes).decode("utf-8")
                content.append({
                    "type": "image_url",
                    "image_url": f"data:{content_type};base64,{image_data}"
                })
            elif content_type.startswith("text/") or file.filename.endswith(".txt"):
                # Sending text file content as context
                text_content = file_bytes.decode("utf-8", errors="ignore")
                content[0]["text"] += f"\n\n[Content of attached file {file.filename}]:\n{text_content}"
            else:
                content[0]["text"] += f"\n\n[User attached a file: {file.filename} ({content_type})]"

        # Add user message
        messages_to_invoke.append(HumanMessage(content=content))

        # Invoke model
        response = llm.invoke(messages_to_invoke)
        res_content = response.content
        
        # Debug
        print(f"DEBUG: Response type: {type(res_content)}")
        
        if isinstance(res_content, list):
            res_content = "".join([p if isinstance(p, str) else p.get("text", str(p)) for p in res_content])
        
        return {"response": str(res_content)}
    except Exception as e:
        print(f"DEBUG: Error in chat_endpoint: {e}")
        return {"error": str(e)}
