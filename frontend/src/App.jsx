import { useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [file, setFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(false);

  const uploadFile = async () => {
    if (!file) {
      setUploadStatus("Please select a PDF first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setUploadStatus("Uploading...");

    try {
      const response = await fetch(`${API_URL}/upload`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        setUploadStatus(data.error || "Upload failed.");
        return;
      }

      setUploadStatus(
        `${data.filename} uploaded successfully. ${data.chunks_created} chunks created.`
      );
    } catch {
      setUploadStatus(
        "Could not connect to the backend. Make sure FastAPI is running."
      );
    }
  };

  const askQuestion = async () => {
    if (!question.trim()) {
      return;
    }

    setLoading(true);
    setAnswer("");
    setSources([]);

    try {
      const response = await fetch(`${API_URL}/ask`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: question,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setAnswer("Something went wrong while generating the answer.");
        return;
      }

      setAnswer(data.answer);
      setSources(data.sources || []);
    } catch {
      setAnswer(
        "Could not connect to the backend. Make sure FastAPI is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Knowledge Agent</h1>
        <p>Ask questions from your uploaded PDF documents.</p>
      </header>

      <main className="container">
        <section className="upload-card">
          <h2>Upload Document</h2>

          <div className="upload-row">
            <input
              type="file"
              accept=".pdf"
              onChange={(event) => setFile(event.target.files[0])}
            />

            <button onClick={uploadFile}>
              Upload PDF
            </button>
          </div>

          {uploadStatus && (
            <p className="status">{uploadStatus}</p>
          )}
        </section>

        <section className="chat-card">
          <h2>Ask a Question</h2>

          <div className="question-row">
            <input
              type="text"
              placeholder="What is cloud computing?"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  askQuestion();
                }
              }}
            />

            <button
              onClick={askQuestion}
              disabled={loading}
            >
              {loading ? "Thinking..." : "Ask"}
            </button>
          </div>

          {answer && (
            <div className="answer">
              <h3>Answer</h3>
              <p>{answer}</p>
            </div>
          )}

          {sources.length > 0 && (
            <div className="sources">
              <h3>Sources</h3>

              {sources.map((source, index) => (
                <div className="source" key={index}>
                  <strong>{source.filename}</strong>
                  <span>Page {source.page}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;