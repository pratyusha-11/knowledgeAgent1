# Knowledge Agent

A simple **Retrieval-Augmented Generation (RAG)** application that lets users upload PDF documents and ask questions based on their content.

The backend extracts text from PDFs, splits it into chunks, converts the chunks into embeddings, stores them in ChromaDB, retrieves relevant information for a question, and uses Groq to generate a concise answer.

## Current Status

**Backend:** Complete
**Frontend:** In progress

## Tech Stack

* **Python** — Backend language
* **FastAPI** — REST API
* **PyPDF** — PDF text extraction
* **Sentence Transformers** — Text embeddings
* **ChromaDB** — Local vector database
* **Groq** — LLM for answer generation

## How It Works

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
Sentence Transformers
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
Groq LLM
 │
 ▼
Final Answer + Sources
```

## Backend Features

### 1. PDF Upload

The API accepts PDF files and extracts their text using PyPDF.

```http
POST /upload
```

The extracted content is split into smaller chunks and stored in ChromaDB.

### 2. Text Chunking

Documents are divided into chunks of approximately **600 words** with **100 words of overlap**.

The overlap helps preserve context between neighboring chunks.

### 3. Embeddings

Each document chunk is converted into a numerical vector using:

```text
all-MiniLM-L6-v2
```

These vectors represent the semantic meaning of the text.

### 4. Vector Search

When a user asks a question, the question is also converted into an embedding.

ChromaDB then finds the most semantically relevant document chunks.

```http
POST /search
```

### 5. Answer Generation

The retrieved chunks are passed to the Groq LLM as context.

The model is instructed to answer using only the retrieved document content.

```http
POST /ask
```

The response contains:

* Generated answer
* Source document
* Source page
* Chunk information

## API Endpoints

| Method | Endpoint  | Purpose                               |
| ------ | --------- | ------------------------------------- |
| GET    | `/`       | Check that the API is running         |
| GET    | `/health` | Health check                          |
| POST   | `/upload` | Upload and process a PDF              |
| POST   | `/search` | Retrieve relevant document chunks     |
| POST   | `/ask`    | Ask a question and generate an answer |

## Project Structure

```text
knowledgeAgent1/
│
├── backend/
│   ├── main.py
│   ├── rag.py
│   ├── requirements.txt
│   └── chroma_db/          # Generated locally
│
├── frontend/               # Coming next
│
├── .env                    # Local API key
├── .gitignore
└── README.md
```

## Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd knowledgeAgent1
```

### 2. Create the backend virtual environment

```bash
cd backend

python -m venv venv
```

### 3. Activate the environment

Windows:

```bash
venv\Scripts\activate
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure the Groq API key

Create a `.env` file in the project root:

```text
GROQ_API_KEY=your_api_key_here
```

Do not commit the `.env` file.

### 6. Start the backend

From the `backend` directory:

```bash
uvicorn main:app --reload
```

The API will be available at:

```text
http://127.0.0.1:8000
```

FastAPI's interactive API documentation is available at:

```text
http://127.0.0.1:8000/docs
```

## Example Workflow

### Upload a PDF

Use:

```http
POST /upload
```

The backend processes the document and stores its chunks in ChromaDB.

### Ask a question

Use:

```http
POST /ask
```

Example request:

```json
{
  "query": "What is cloud computing?"
}
```

The backend:

1. Converts the question into an embedding.
2. Searches ChromaDB.
3. Retrieves the most relevant chunks.
4. Sends those chunks to the Groq LLM.
5. Generates a concise answer.
6. Returns the answer with source information.

## Environment Variables

| Variable       | Description                         |
| -------------- | ----------------------------------- |
| `GROQ_API_KEY` | API key used to access the Groq LLM |

## Current Limitations

* Currently focused on PDF documents.
* ChromaDB is stored locally.
* The frontend is not yet implemented.
* Authentication is not currently included.
* Documents are currently managed through the local vector database.

## Roadmap

* [x] FastAPI backend
* [x] PDF text extraction
* [x] Text chunking
* [x] Embedding generation
* [x] ChromaDB vector storage
* [x] Semantic retrieval
* [x] Groq answer generation
* [x] Source/page tracking
* [ ] React frontend
* [ ] PDF upload interface
* [ ] Chat interface
* [ ] Frontend source display
* [ ] Error handling and final testing
* [ ] Final documentation

## Goal

The goal of this project is to build a **simple and understandable RAG system** where every major component can be understood and explained rather than relying on unnecessary infrastructure or services.
