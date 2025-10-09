import React, { useState, useEffect } from 'react';
import './Pages.css';
import { API_URL } from './config';

function Pages() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  
  // Filter states
  const [filters, setFilters] = useState({
    search: '',
    limit: 10
  });

  const fetchPages = async (page = 1, filterParams = filters) => {
    setLoading(true);
    setError(null);

    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: filterParams.limit.toString(),
        ...(filterParams.search && { search: filterParams.search })
      });

      const response = await fetch(`${API_URL}/api/pages?${queryParams}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Basic YWRtaW46cGFzc3dvcmQ='
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success) {
        setPages(result.data || []);
        setTotalPages(result.pagination?.totalPages || 1);
        setTotalItems(result.pagination?.totalItems || 0);
        setCurrentPage(result.pagination?.currentPage || page);
      } else {
        throw new Error(result.message || 'Failed to fetch pages');
      }
    } catch (error) {
      console.error('Failed to fetch pages:', error);
      setError(`Failed to fetch pages: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPages(1, filters);
  }, []);

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    setCurrentPage(1);
    fetchPages(1, newFilters);
  };

  const handlePageChange = (page) => {
    fetchPages(page, filters);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchPages(1, filters);
  };

  const renderPage = (page) => {
    const imageAssets = page.assets?.filter(asset => asset.asset_type === 'image') || [];
    const videoAssets = page.assets?.filter(asset => asset.asset_type === 'video') || [];
    const totalAssets = page.assets?.length || 0;

    return (
      <div key={page.id} className="page-item">
        <div className="page-header">
          <div className="page-info">
            <h3 className="page-title">{page.title}</h3>
            <p className="page-url">{page.url}</p>
            {page.description && page.description.trim() && (
              <p className="page-description">{page.description}</p>
            )}
            <div className="page-meta">
              <span 
                className={`status ${page.success ? 'success' : 'failed'}`}
                role="status"
                aria-label={page.success ? 'Scraping completed successfully' : 'Scraping failed'}
                title={page.success ? 'This page was scraped successfully' : 'This page scraping failed'}
              >
                {page.success ? 'Success' : 'Failed'}
              </span>
              <span className="page-id">ID: {page.id}</span>
              <span className="asset-count">{totalAssets} assets</span>
              <span className="created-date">
                {new Date(page.created_at).toLocaleString()}
              </span>
            </div>
            {page.error_message && (
              <div className="error-message">
                <strong>Error:</strong> {page.error_message}
              </div>
            )}
          </div>
        </div>

        {totalAssets > 0 && (
          <div className="page-assets">
            <div className="assets-summary">
              <h4>Assets ({totalAssets})</h4>
              <div className="asset-breakdown">
                {imageAssets.length > 0 && (
                  <span className="image-count">
                    📷 {imageAssets.length} images
                  </span>
                )}
                {videoAssets.length > 0 && (
                  <span className="video-count">
                    🎥 {videoAssets.length} videos
                  </span>
                )}
              </div>
            </div>

            <div className="assets-preview">
              {imageAssets.slice(0, 6).map((asset, index) => (
                <div key={asset.id} className="asset-preview">
                  <img 
                    src={asset.asset_url} 
                    alt={asset.alt_text || `Asset preview from ${page.title}`} 
                    title={asset.alt_text || `Asset from ${page.title}`}
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                    loading="lazy"
                  />
                  {asset.alt_text && (
                    <p className="asset-alt">{asset.alt_text}</p>
                  )}
                </div>
              ))}
              
              {videoAssets.slice(0, 2).map((asset, index) => (
                <div key={asset.id} className="asset-preview video-preview">
                  <video 
                    controls 
                    preload="metadata"
                    muted
                  >
                    <source src={asset.asset_url} type="video/webm" />
                    Your browser does not support the video tag.
                  </video>
                  <p className="asset-alt">Video {index + 1}</p>
                </div>
              ))}

              {totalAssets > 8 && (
                <div className="more-assets">
                  <span>+{totalAssets - 8} more assets</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="Pages">
      <header className="Pages-header" role="banner">
        <h2>Pages Browser</h2>
        <p>Browse scraped pages with their assets</p>
      </header>
      
      <main className="Pages-main" role="main">
        <div className="pages-container">
          {/* Filters Section */}
          <div className="filters-section">
            <h2>Filters</h2>
            <form onSubmit={handleSearch} className="filters-form">
              <div className="filter-row">
                <div className="filter-group">
                  <label htmlFor="search">Search:</label>
                  <input
                    id="search"
                    type="text"
                    value={filters.search}
                    onChange={(e) => setFilters({...filters, search: e.target.value})}
                    placeholder="Search in titles, URLs, descriptions..."
                  />
                </div>

                <div className="filter-group">
                  <label htmlFor="limit">Items per page:</label>
                  <select 
                    id="limit"
                    value={filters.limit} 
                    onChange={(e) => handleFilterChange('limit', parseInt(e.target.value))}
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                  </select>
                </div>

                <button type="submit" className="search-button">
                  Search
                </button>
              </div>
            </form>
          </div>

          {/* Results Section */}
          <div className="results-section">
            <div className="results-header">
              <h2>Scraped Pages ({totalItems} total)</h2>
              {loading && <div className="loading-spinner">Loading...</div>}
            </div>

            {error && (
              <div className="error-message">
                <p>{error}</p>
              </div>
            )}

            {!loading && !error && pages.length === 0 && (
              <div className="no-results">
                <p>No pages found matching your criteria.</p>
              </div>
            )}

            {!loading && !error && pages.length > 0 && (
              <>
                <div className="pages-list">
                  {pages.map(renderPage)}
                </div>

                {/* Pagination */}
                <div className="pagination">
                  <button 
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage <= 1}
                    className="page-button prev"
                  >
                    Previous
                  </button>
                  
                  <div className="page-numbers">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const pageNum = Math.max(1, currentPage - 2) + i;
                      if (pageNum > totalPages) return null;
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`page-number ${pageNum === currentPage ? 'active' : ''}`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  
                  <button 
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    className="page-button next"
                  >
                    Next
                  </button>
                </div>

                <div className="pagination-info">
                  <p>Page {currentPage} of {totalPages} ({totalItems} total pages)</p>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default Pages;
