import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import Assets from './Assets';
import Pages from './Pages';
import { API_URL } from './config';

function App() {
  const [url, setUrl] = useState('');
  const [scrapedData, setScrapedData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleScrape = async () => {
    if (!url) {
      alert('Please enter a URL');
      return;
    }

    setLoading(true);
    setError(null);
    setScrapedData(null);

    try {
      // Record start time for response time calculation
      const startTime = performance.now();
      
      const response = await fetch(`${API_URL}/api/scrape`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Basic YWRtaW46cGFzc3dvcmQ='
        },
        body: JSON.stringify({
          urls: [url]
        })
      });

      // Calculate response time
      const endTime = performance.now();
      const responseTime = Math.round(endTime - startTime);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success && result.results && result.results.length > 0) {
        setScrapedData({
          url: url,
          timestamp: new Date().toLocaleString(),
          data: result.results[0].data,
          success: result.results[0].success,
          responseTime: responseTime,
          cacheStats: result.cacheStats || null
        });
      } else {
        throw new Error('No data returned from scraping');
      }
    } catch (error) {
      console.error('Scraping failed:', error);
      setError(`Scraping failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Router>
      <div className="App">
        <header className="App-header" role="banner">
          <h1>Momo's Web Scraper</h1>
          <p>A simple React web scraping application</p>
          <nav className="App-nav" role="navigation" aria-label="Main navigation">
            <Link to="/" className="nav-link">Scraper</Link>
            <Link to="/assets" className="nav-link">Assets Browser</Link>
            <Link to="/pages" className="nav-link">Pages Browser</Link>
          </nav>
        </header>
      
        <Routes>
          <Route path="/" element={
            <main className="App-main" role="main">
              <section className="scraper-container" aria-labelledby="scraper-heading">
                <div className="input-section">
                  <h2 id="scraper-heading">Enter URL to Scrape</h2>
                  <form onSubmit={(e) => { e.preventDefault(); handleScrape(); }} className="scraper-form">
                    <div className="input-group">
                      <label htmlFor="url-input" className="url-label">Website URL:</label>
                      <input
                        id="url-input"
                        type="url"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://example.com"
                        className="url-input"
                        aria-label="Enter website URL to scrape"
                        required
                      />
                      <button 
                        type="submit"
                        disabled={loading}
                        className="scrape-button"
                        aria-describedby="scraper-description"
                      >
                        {loading ? 'Scraping...' : 'Scrape'}
                      </button>
                    </div>
                  </form>
                </div>

                {error && (
                  <div className="error-section">
                    <h2>Error</h2>
                    <div className="error-card">
                      <p>{error}</p>
                    </div>
                  </div>
                )}

                {scrapedData && (
                  <div className="results-section">
                    <h2>Scraped Data</h2>
                    <div className="result-card">
                      <h3>Scraping Results</h3>
                      <p><strong>URL:</strong> {scrapedData.url}</p>
                      <p><strong>Status:</strong> {scrapedData.success ? 'Success' : 'Failed'}</p>
                      <p><strong>Scraped at:</strong> {scrapedData.timestamp}</p>
                      <p><strong>Response Time:</strong> {scrapedData.responseTime}ms</p>
                      
                      {scrapedData.cacheStats && (
                        <div className="cache-info">
                          <h4>Cache Information</h4>
                          <div className="cache-stats">
                            <p><strong>Cache Hit Rate:</strong> {scrapedData.cacheStats.cacheHitRate}%</p>
                            <p><strong>Total Requests:</strong> {scrapedData.cacheStats.totalRequests}</p>
                            <p><strong>Cached Requests:</strong> {scrapedData.cacheStats.cachedRequests}</p>
                            <p><strong>Fresh Requests:</strong> {scrapedData.cacheStats.freshRequests}</p>
                            <div className={`cache-status ${scrapedData.cacheStats.cachedRequests > 0 ? 'cache-hit' : 'cache-miss'}`}>
                              {scrapedData.cacheStats.cachedRequests > 0 ? '📦 Data served from cache' : '🔄 Fresh data fetched'}
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {scrapedData.data && (
                        <div className="data-sections">
                          {scrapedData.data.images && scrapedData.data.images.length > 0 && (
                            <div className="images-section">
                              <h4>Images Found ({scrapedData.data.images.length})</h4>
                              <div className="images-grid">
                                {scrapedData.data.images.slice(0, 12).map((image, index) => (
                                  <div key={index} className="image-item">
                                    <img 
                                      src={image.url} 
                                      alt={image.alt || `Scraped image ${index + 1} from ${scrapedData.url}`} 
                                      title={image.title || `Image ${index + 1}`}
                                      onError={(e) => {
                                        e.target.style.display = 'none';
                                      }}
                                      loading="lazy"
                                    />
                                    {image.alt && <p className="image-caption">{image.alt}</p>}
                                  </div>
                                ))}
                              </div>
                              {scrapedData.data.images.length > 12 && (
                                <p className="more-items">... and {scrapedData.data.images.length - 12} more images</p>
                              )}
                            </div>
                          )}

                          {scrapedData.data.videos && scrapedData.data.videos.length > 0 && (
                            <div className="videos-section">
                              <h4>Videos Found ({scrapedData.data.videos.length})</h4>
                              <div className="videos-list">
                                {scrapedData.data.videos.slice(0, 5).map((video, index) => (
                                  <div key={index} className="video-item">
                                    <video 
                                      controls 
                                      preload="metadata"
                                      poster={video.poster}
                                    >
                                      <source src={video.url} type={video.type} />
                                      Your browser does not support the video tag.
                                    </video>
                                    <p className="video-info">Type: {video.type}</p>
                                  </div>
                                ))}
                              </div>
                              {scrapedData.data.videos.length > 5 && (
                                <p className="more-items">... and {scrapedData.data.videos.length - 5} more videos</p>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </section>
            </main>
          } />
          <Route path="/assets" element={<Assets />} />
          <Route path="/pages" element={<Pages />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
