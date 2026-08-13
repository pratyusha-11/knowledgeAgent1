# 📚 Knowledge Agent

A simple Retrieval-Augmented Generation (RAG) application that lets users upload PDF documents and ask questions based on their content.

The system retrieves relevant information from the uploaded document and uses an LLM to generate a concise, grounded answer instead of relying only on the model's general knowledge.

## ✨ Features

* 📄 Upload PDF documents
* ✂️ Split documents into overlapping text chunks
* 🧠 Generate semantic embeddings
* 🔎 Perform vector similarity search
* 📌 Restrict retrieval to the uploaded document
* 🎯 Filter low-relevance results
* 🤖 Generate answers using Groq
* 📚 Return source document and page information
* 💻 React-based web interface
* ⚡ FastAPI backend

## 🏗️ Architecture

```text
                    PDF
                     │
                     ▼
              Text Extraction
                     │
                     ▼
              Text Chunking
                     │
                     ▼
          Sentence Transformer
                     │
                     ▼
                Embeddings
                     │
                     ▼
                 ChromaDB
                     │
                     ▼
              Similarity Search
                     │
                     ▼
             Relevant Chunks
                     │
                     ▼
             Groq / Llama 3.3
                     │
                     ▼
          Grounded Answer + Sources
```

## 🛠️ Tech Stack

| Technology                | Purpose                     |
| ------------------------- | --------------------------- |
| **React + Vite**          | Frontend                    |
| **FastAPI**               | Backend API                 |
| **PyPDF**                 | PDF text extraction         |
| **Sentence Transformers** | Text embeddings             |
| **ChromaDB**              | Vector database             |
| **Groq**                  | LLM-based answer generation |

The project intentionally uses a small, understandable stack rather than adding unnecessary frameworks.

## 🔄 How It Works

### 1. Upload

The user uploads a PDF through the React frontend.

### 2. Extract

FastAPI receives the PDF and extracts its text using PyPDF.

### 3. Chunk

The extracted text is divided into smaller overlapping chunks while preserving page information.

### 4. Embed

Each chunk is converted into a semantic vector using:

```text
all-MiniLM-L6-v2
```

### 5. Store

The embeddings and associated metadata are stored in ChromaDB.

### 6. Retrieve

When the user asks a question, the question is converted into an embedding and compared with the stored document embeddings.

Only relevant chunks from the selected document are considered.

### 7. Generate

The retrieved context is passed to the Groq-hosted LLM.

The model is instructed to answer using only the retrieved document context.

### 8. Return

The frontend displays the generated answer together with source information.

## 📁 Project Structure

```text
knowledgeAgent1/
│
├── backend/
│   ├── main.py
│   ├── rag.py
│   ├── requirements.txt
│   └── .gitignore
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── screenshots/
├── documents/
├── .gitignore
├── README.md
└── LICENSE
```

## 🚀 Running Locally

### Backend

Navigate to the backend:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file and add:

```env
GROQ_API_KEY=your_api_key_here
```

Start FastAPI:

```bash
python -m uvicorn main:app --reload
```

The API runs at:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### Frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the URL displayed by Vite.

## 🔌 API Endpoints

| Method | Endpoint  | Purpose                                   |
| ------ | --------- | ----------------------------------------- |
| GET    | `/`       | API status                                |
| GET    | `/health` | Health check                              |
| POST   | `/upload` | Upload and process a PDF                  |
| POST   | `/search` | Retrieve relevant chunks                  |
| POST   | `/ask`    | Generate an answer from retrieved context |

## 🧪 Example Workflow

```text
1. Start the FastAPI backend
2. Start the React frontend
3. Upload a PDF
4. Wait for document processing
5. Ask a question
6. Retrieve relevant document chunks
7. Generate a grounded answer
8. Display the answer and sources
```

## 🔐 Environment Variables

| Variable       | Description                            |
| -------------- | -------------------------------------- |
| `GROQ_API_KEY` | API key used for LLM answer generation |

Never commit `.env` or API keys to GitHub.

## 📸 Screenshots

### Document Upload

![Document Upload](screenshots/upload.png)

### Question & Answer

![Question and Answer](screenshots/question-answer.png)

### Source Information

![Sources](screenshots/source.png)

## 🎯 Project Goal

The goal of this project was to understand and implement the core RAG pipeline from document ingestion to grounded answer generation using a small and understandable technology stack.

Rather than treating an LLM as a standalone chatbot, the system first retrieves information from the user's document and then uses that information as context for answer generation.

## 🔮 Future Improvements

* Support additional document formats
* Improve retrieval and reranking
* Add conversation history
* Add document management
* Add automated evaluation of retrieval quality
* Deploy the application

## 👩‍💻 Author

**Pratyusha Nalavade (PT)**

GitHub:
https://github.com/pratyusha-11
