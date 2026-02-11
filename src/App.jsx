import { useState } from 'react';
import ReactMarkdown from 'react-markdown';

function App() {
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!youtubeUrl) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('http://localhost:3001/api/summarize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ youtubeUrl }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to process video');
      }

      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setYoutubeUrl('');
    setResult(null);
    setError(null);
  };

  return (
    <div className="app">
      <div className="container">
        <div className="header">
          <h1>🎥 YouTube Notes Generator</h1>
          <p className="subtitle">Transform any YouTube video into structured notes with AI</p>
        </div>

        <form onSubmit={handleSubmit} className="input-section">
          <div className="input-wrapper">
            <input
              type="text"
              placeholder="Paste YouTube URL here... (e.g., https://www.youtube.com/watch?v=...)"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              disabled={loading}
              className="url-input"
            />
            {youtubeUrl && !loading && (
              <button type="button" onClick={handleClear} className="clear-btn">
                ✕
              </button>
            )}
          </div>

          <button type="submit" disabled={!youtubeUrl || loading} className="submit-btn">
            {loading ? (
              <>
                <span className="btn-spinner"></span>
                Generating Notes...
              </>
            ) : (
              <>
                ✨ Generate Notes
              </>
            )}
          </button>
        </form>

        {loading && (
          <div className="loading-card">
            <div className="loading-content">
              <div className="spinner"></div>
              <h3>Processing your video...</h3>
              <p>Fetching transcript and generating structured notes</p>
            </div>
          </div>
        )}

        {error && (
          <div className="error-card">
            <div className="error-icon">⚠️</div>
            <h3>Oops! Something went wrong</h3>
            <p>{error}</p>
            <button onClick={handleClear} className="retry-btn">Try Another Video</button>
          </div>
        )}

        {result && (
          <div className="results">
            <div className="video-header">
              <div className="video-info-card">
                <div className="video-badge">📺 Video</div>
                <h2>{result.video.title}</h2>
                <a 
                  href={result.video.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="video-link"
                >
                  Watch on YouTube →
                </a>
              </div>
            </div>

            <div className="notes-card">
              <div className="notes-header">
                <h2>📝 Your Notes</h2>
                <button 
                  onClick={() => navigator.clipboard.writeText(result.notes)}
                  className="copy-btn"
                >
                  📋 Copy Notes
                </button>
              </div>
              <div className="notes-content">
                <ReactMarkdown>{result.notes}</ReactMarkdown>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
