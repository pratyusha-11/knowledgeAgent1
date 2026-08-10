import os

import chromadb
from sentence_transformers import SentenceTransformer
from dotenv import load_dotenv
from groq import Groq


# Load environment variables
load_dotenv()


# -----------------------------
# Embedding Model
# -----------------------------

embedding_model = SentenceTransformer("all-MiniLM-L6-v2")


# -----------------------------
# Groq
# -----------------------------

groq_client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)


# -----------------------------
# ChromaDB
# -----------------------------

chroma_client = chromadb.PersistentClient(
    path="./chroma_db"
)

collection = chroma_client.get_or_create_collection(
    name="knowledge_base",
    metadata={"hnsw:space": "cosine"}
)


# -----------------------------
# Text Chunking
# -----------------------------
def create_chunks(pages, chunk_size=600, overlap=100):

    chunks = []

    for page_number, text in pages:

        words = text.split()

        start = 0

        while start < len(words):

            end = start + chunk_size

            chunk = " ".join(words[start:end])

            if chunk:
                chunks.append({
                    "text": chunk,
                    "page": page_number
                })

            start += chunk_size - overlap

    return chunks


# -----------------------------
# Store Chunks
# -----------------------------
def store_chunks(chunks, filename):

    ids = []
    documents = []
    metadatas = []
    embeddings = []

    for i, chunk_data in enumerate(chunks):

        chunk = chunk_data["text"]
        page = chunk_data["page"]

        ids.append(f"{filename}_{i}")

        documents.append(chunk)

        metadatas.append({
            "filename": filename,
            "page": page,
            "chunk": i
        })

        embedding = embedding_model.encode(chunk).tolist()

        embeddings.append(embedding)

    if chunks:

        collection.upsert(
            ids=ids,
            documents=documents,
            metadatas=metadatas,
            embeddings=embeddings
        )

    return len(chunks)


# -----------------------------
# Search
# -----------------------------

def search_chunks(query, filename, top_k=3, distance_threshold=0.7):

    query_embedding = embedding_model.encode(query).tolist()

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=top_k,
        where={
            "filename": filename
        },
        include=["documents", "metadatas", "distances"]
    )

    documents = results["documents"][0]
    metadatas = results["metadatas"][0]
    distances = results["distances"][0]

    filtered_results = []

    for document, metadata, distance in zip(
        documents,
        metadatas,
        distances
    ):

        if distance <= distance_threshold:
            filtered_results.append({
                "text": document,
                "metadata": metadata,
                "distance": distance
            })

    return filtered_results


# -----------------------------
# Generate Answer
# -----------------------------

def generate_answer(query, filename, top_k=3):

    results = search_chunks(
        query,
        filename,
        top_k
    )

    if not results:
        return {
            "answer": "I couldn't find the answer in the uploaded documents.",
            "sources": []
        }

    context = "\n\n".join(
        result["text"]
        for result in results
    )

    prompt = f"""
You are a knowledge assistant.

Answer the user's question using ONLY the provided context.

Rules:

- Answer directly and concisely.
- Keep the answer to 2-4 sentences.
- Do not repeat the context.
- Do not add unrelated information.
- Do not make up information.
- If the answer is not present in the context, say:
  "I couldn't find the answer in the uploaded documents."

Context:
{context}

Question:
{query}

Answer:
"""

    response = groq_client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0
    )

    answer = response.choices[0].message.content

    return {
        "answer": answer,
        "sources": [
            result["metadata"]
            for result in results
        ]
    }