import { useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [file, setFile] = useState(null);
  const [uploadedFile, setUploadedFile] = useState("");
  const [uploading, setUploading] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];

    setFile(selectedFile || null);
    setUploadedFile("");
    setUploadMessage("");
    setError("");
    setAnswer("");
    setSources([]);
  };

  const uploadFile = async () => {
    if (!file) {
      setError("Please select a PDF first.");
      return;
    }

    setUploading(true);
    setError("");
    setUploadMessage("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`${API_URL}/upload`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        setError(data.error || "Failed to upload the document.");
        return;
      }

      setUploadedFile(data.filename);

      setUploadMessage(
        `${data.chunks_created} document chunks are ready for questions.`
      );
    } catch {
      setError(
        "Could not connect to the backend. Make sure FastAPI is running."
      );
    } finally {
      setUploading(false);
    }
  };

  const askQuestion = async () => {
    if (!question.trim()) {
      setError("Please enter a question.");
      return;
    }

    setLoading(true);
    setError("");
    setAnswer("");
    setSources([]);

    try {
      const response = await fetch(`${API_URL}/ask`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: question.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.detail || "Failed to generate an answer.");
        return;
      }

      setAnswer(data.answer || "No answer was generated.");
      setSources(data.sources || []);
    } catch {
      setError(
        "Could not connect to the backend. Make sure FastAPI is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">K</div>

          <div>
            <h1>Knowledge Agent</h1>
            <p>Ask questions from your documents using AI</p>
          </div>
        </div>
      </header>

      <main className="container">
        {/* Upload */}
        <section className="card">
          <div className="section-header">
            <div>
              <span className="step">01</span>
              <h2>Upload document</h2>
            </div>

            <span className="badge">PDF</span>
          </div>

          <label className="upload-area">
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
            />

            <div className="upload-icon">↑</div>

            <div>
              <strong>
                {file ? file.name : "Choose a PDF document"}
              </strong>

              <span>
                {file
                  ? "Ready to upload"
                  : "Select a document from your computer"}
              </span>
            </div>
          </label>

          <button
            className="primary-button"
            onClick={uploadFile}
            disabled={!file || uploading}
          >
            {uploading ? "Processing..." : "Upload document"}
          </button>

          {uploadedFile && (
            <div className="success-box">
              <div className="success-icon">✓</div>

              <div>
                <strong>{uploadedFile}</strong>
                <p>{uploadMessage}</p>
              </div>
            </div>
          )}
        </section>

        {/* Ask */}
        <section className="card">
          <div className="section-header">
            <div>
              <span className="step">02</span>
              <h2>Ask a question</h2>
            </div>

            {uploadedFile && (
              <span className="ready-badge">Document ready</span>
            )}
          </div>

          <div className="question-row">
            <input
              className="question-input"
              type="text"
              value={question}
              placeholder="e.g. What is cloud computing?"
              onChange={(event) => {
                setQuestion(event.target.value);
                setError("");
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !loading) {
                  askQuestion();
                }
              }}
            />

            <button
              className="ask-button"
              onClick={askQuestion}
              disabled={loading}
            >
              {loading ? "Thinking..." : "Ask"}
            </button>
          </div>

          {error && (
            <div className="error-box">
              <span>!</span>
              {error}
            </div>
          )}

          {loading && (
            <div className="loading-box">
              <div className="spinner"></div>
              <span>
                Searching your document and generating an answer...
              </span>
            </div>
          )}

          {answer && !loading && (
            <div className="result-section">
              <div className="result-header">
                <h3>Answer</h3>
                <span>AI generated</span>
              </div>

              <div className="answer-box">
                {answer}
              </div>
            </div>
          )}

          {sources.length > 0 && (
            <div className="result-section">
              <div className="result-header">
                <h3>Sources</h3>
                <span>{sources.length} relevant sources</span>
              </div>

              <div className="sources">
                {sources.map((source, index) => (
                  <div className="source-card" key={index}>
                    <div className="source-number">
                      {index + 1}
                    </div>

                    <div className="source-details">
                      <strong>{source.filename}</strong>

                      <span>
                        Page {source.page} · Chunk {source.chunk}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>

      <footer>
        <span>Knowledge Agent</span>
        <span>RAG-powered document Q&A</span>
      </footer>
    </div>
  );
}

export default App;