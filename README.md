# DocuRAG – AI-Powered Document Question Answering

DocuRAG is a locally running, AI-powered document question-answering application built using **Retrieval-Augmented Generation (RAG)**.

It allows users to upload documents and ask natural-language questions about their content. The application retrieves relevant information from uploaded documents and uses a locally running Large Language Model (LLM) to generate contextual answers.

## Features

- Upload PDF, DOCX, and TXT documents.
- Extract text from uploaded documents.
- Generate semantic embeddings using Sentence Transformers.
- Store and search document embeddings using ChromaDB.
- Ask questions using natural language.
- Retrieve relevant document chunks using semantic search.
- Generate AI responses using a locally running Ollama model.
- Stream responses to the frontend.
- Filter questions by individual documents or search across all documents.
- ChatGPT-inspired user interface.
- Dark and light themes.
- Local-first architecture.

## Tech Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Backend | Python, FastAPI |
| Vector Database | ChromaDB |
| Embedding Model | all-MiniLM-L6-v2 |
| LLM Runtime | Ollama |
| Language Model | Qwen 2.5 3B |
| PDF Processing | PyMuPDF |
| DOCX Processing | python-docx |
| HTTP Client | Axios |

## Architecture

```text
                 User
                  |
                  v
          React Frontend
                  |
                  v
           FastAPI Backend
                  |
          +-------+-------+
          |               |
          v               v
    Document Upload   Chat API
          |               |
          v               v
    Text Extraction   Query Embedding
          |               |
          v               v
    Text Chunking     ChromaDB Search
          |               |
          v               v
    Embeddings        Relevant Chunks
          |               |
          v               v
       ChromaDB ------> Ollama
                          |
                          v
                    Generated Answer
                          |
                          v
                    React Frontend
```

## How RAG Works

1. **Document Upload:** The user uploads a PDF, DOCX, or TXT file.
2. **Text Extraction:** The backend extracts text from the document.
3. **Chunking:** Extracted text is divided into smaller chunks.
4. **Embedding Generation:** Sentence Transformers converts chunks into vector embeddings.
5. **Vector Storage:** ChromaDB stores the embeddings and associated metadata.
6. **Question Processing:** The user's question is converted into an embedding.
7. **Retrieval:** ChromaDB searches for the most relevant document chunks.
8. **Generation:** Retrieved context is passed to the Ollama model.
9. **Response Streaming:** The generated answer is streamed to the frontend.

## Prerequisites

Install the following before running the project:

- Python 3.10 or later
- Node.js and npm
- Git
- Ollama

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Mahinth/DocuRAG.git
cd DocuRAG
```

### 2. Set up the backend

```bash
cd backend

python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

### 3. Set up Ollama

Install Ollama and download the model:

```bash
ollama pull qwen2.5:3b
```

Make sure Ollama is running before using the application.

### 4. Start the backend

From the backend directory:

```bash
uvicorn app.main:app --reload
```

### 5. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Project Structure

```text
DocuRAG/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── services/
│   │   └── main.py
│   ├── tests/
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   └── App.tsx
│   └── package.json
│
├── .gitignore
└── README.md
```
## Screenshots

### Chat Interface – Light Mode
![Chat Light Mode](screenshots/chat-light.png)

### Chat Interface – Dark Mode
![Chat Dark Mode](screenshots/chat-dark.png)

### Document Management
![Document Management](screenshots/documents.png)

## Design Goals

- Keep document processing and AI inference local.
- Use semantic search rather than simple keyword matching.
- Build a modular backend architecture.
- Provide a simple and intuitive user experience.
- Make document-based question answering accessible.

## Future Improvements

- Conversation-aware question answering.
- Support for additional document formats.
- Improved retrieval using reranking.
- Document preview and citation references.
- Docker-based deployment.
- Automated testing and CI/CD.

## Author

**Mahinth**

GitHub: [@Mahinth](https://github.com/Mahinth)

---

If you find this project useful, consider giving the repository a star!
