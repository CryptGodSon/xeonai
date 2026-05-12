<div align="center">
    <img src="logo/logoxeonai.png" alt="XEONAI Logo" width="150" height="auto">
    <h1>XEONAI - Advanced Multimodal AI Assistant</h1>
</div>

<p align="center">
    A highly interactive, modern web application powered by <b>FastAPI</b>, <b>LangChain</b>, and <b>Google Gemini 1.5 Flash</b>. 
    Built with a pure, high-performance vanilla JavaScript frontend and styled with Glassmorphism and Deep Space themes.
</p>

## 🚀 Overview

XEONAI is an intelligent, multimodal conversational agent. It features a cutting-edge user interface engineered to provide an engaging, distraction-free environment. Under the hood, it utilizes Google's Gemini models via LangChain, served through a robust Python FastAPI backend.

### ✨ Key Features

- **Multimodal Chat Interface:** Seamlessly supports text and file attachments (images, text files) processing via FastAPI `UploadFile`.
- **High-Fidelity Animations:** Leverages `anime.js` for butter-smooth interactions, scroll transitions, and complex modal animations.
- **Dynamic System Configuration:** Real-time modification of AI behavior (Temperature, Response Length, Custom System Prompts) via an interactive Settings Panel.
- **Integrated Auth Flow UI:** A modern, animated Login/Sign Up modal component.
- **Auditory Feedback:** Utilizes `AudioContext` and static audio assets for a rich, immersive user experience upon initialization and interactions.

## 🎥 Preview

![XEONAI Demo](demopreview.gif)

## 🛠️ Tech Stack

- **Backend:** Python, FastAPI, Uvicorn
- **AI Integration:** LangChain (`langchain-google-genai`), Gemini 1.5 Flash API
- **Frontend:** HTML5, CSS3, Vanilla JavaScript, Vite (Bundler)
- **Animation Engine:** Anime.js
- **Icons:** FontAwesome

## ⚙️ Local Development Setup

To run this project locally, follow these steps:

### 1. Clone the repository
```bash
git clone https://github.com/CryptGodSon/xeonai.git
cd xeonai
```

### 2. Set up the Python Backend
Create a virtual environment and install the required dependencies:
```bash
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
```

### 3. Environment Variables
Create a `.env` file in the root directory and add your Google Gemini API key:
```env
GEMINI_API_KEY=your_google_gemini_api_key_here
```

### 4. Build the Frontend
Ensure you have Node.js installed, then build the static assets:
```bash
cd frontend
npm install
npm run build
cd ..
```

### 5. Run the Server
Start the FastAPI server using Uvicorn:
```bash
uvicorn main:app --reload --port 8000
```
Then, open your browser and navigate to `http://localhost:8000`.

## 📬 Contact
- **GitHub:** [@CryptGodSon](https://github.com/CryptGodSon)
- **Email:** montemr@gmail.com

## 📜 License
This project is for educational and portfolio purposes. 

---
<div align="center">
    <i>Engineered with precision. Designed for the future.</i>
</div>
