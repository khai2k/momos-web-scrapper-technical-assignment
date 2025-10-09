import React, { useState, useEffect } from 'react';
import './Assets.css';
import { API_URL } from './config';

function Assets() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalAssets, setTotalAssets] = useState(0);
  
  // Filter states
  const [filters, setFilters] = useState({
    type: 'image',
    search: '',
    scrapedPageId: '',
    limit: 20
  });

  const fetchAssets = async (page = 1, filterParams = filters) => {
    setLoading(true);
    setError(null);

    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: filterParams.limit.toString(),
        type: filterParams.type,
        ...(filterParams.search && { search: filterParams.search }),
        ...(filterParams.scrapedPageId && { scrapedPageId: filterParams.scrapedPageId })
      });

      const response = await fetch(`${API_URL}/api/assets?${queryParams}`, {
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
        setAssets(result.data || []);
        setTotalPages(result.pagination?.totalPages || 1);
        setTotalAssets(result.pagination?.totalItems || 0);
        setCurrentPage(result.pagination?.currentPage || page);
      } else {
        throw new Error(result.message || 'Failed to fetch assets');
      }
    } catch (error) {
      console.error('Failed to fetch assets:', error);
      setError(`Failed to fetch assets: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets(1, filters);
  }, []);

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    setCurrentPage(1);
    fetchAssets(1, newFilters);
  };

  const handlePageChange = (page) => {
    fetchAssets(page, filters);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchAssets(1, filters);
  };

  const renderAsset = (asset) => {
    if (asset.asset_type === 'image') {
      return (
        <div key={asset.id} className="asset-item image-asset">
          <img 
            src={asset.asset_url} 
            alt={asset.alt_text || `Asset image from page ${asset.scraped_page_id}`} 
            title={asset.alt_text || `Asset from page ${asset.scraped_page_id}`}
            onError={(e) => {
              e.target.style.display = 'none';
            }}
            loading="lazy"
          />
          <div className="asset-info">
            <h4>{asset.alt_text || 'Untitled'}</h4>
            <p className="asset-url">{asset.asset_url}</p>
            {asset.alt_text && <p className="asset-alt">{asset.alt_text}</p>}
            <div className="asset-meta">
              <span className="asset-id">ID: {asset.id}</span>
              <span className="asset-page">Page: {asset.scraped_page_id}</span>
              <span className="asset-type">Type: {asset.asset_type}</span>
            </div>
            {asset.scrapedPage && (
              <div className="scraped-page-info">
                <h5>Source Page:</h5>
                <p className="page-title">{asset.scrapedPage.title}</p>
                <p className="page-url">{asset.scrapedPage.url}</p>
                <p className="page-description">{asset.scrapedPage.description}</p>
              </div>
            )}
            <div className="asset-dates">
              <span className="created-date">Created: {new Date(asset.created_at).toLocaleString()}</span>
            </div>
          </div>
        </div>
      );
    } else if (asset.asset_type === 'video') {
      return (
        <div key={asset.id} className="asset-item video-asset">
          <video 
            controls 
            preload="metadata"
            poster={asset.poster}
          >
            <source src={asset.asset_url} type={asset.asset_type} />
            Your browser does not support the video tag.
          </video>
          <div className="asset-info">
            <h4>{asset.alt_text || 'Untitled Video'}</h4>
            <p className="asset-url">{asset.asset_url}</p>
            <div className="asset-meta">
              <span className="asset-id">ID: {asset.id}</span>
              <span className="asset-page">Page: {asset.scraped_page_id}</span>
              <span className="asset-type">Type: {asset.asset_type}</span>
            </div>
            {asset.scrapedPage && (
              <div className="scraped-page-info">
                <h5>Source Page:</h5>
                <p className="page-title">{asset.scrapedPage.title}</p>
                <p className="page-url">{asset.scrapedPage.url}</p>
                <p className="page-description">{asset.scrapedPage.description}</p>
              </div>
            )}
            <div className="asset-dates">
              <span className="created-date">Created: {new Date(asset.created_at).toLocaleString()}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="Assets">
      <header className="Assets-header" role="banner">
        <h2>Asset Browser</h2>
        <p>Browse and filter scraped assets with pagination</p>
      </header>
      
      <main className="Assets-main" role="main">
        <div className="assets-container">
          {/* Filters Section */}
          <div className="filters-section">
            <h2>Filters</h2>
            <form onSubmit={handleSearch} className="filters-form">
              <div className="filter-row">
                <div className="filter-group">
                  <label htmlFor="type">Asset Type:</label>
                  <select 
                    id="type"
                    value={filters.type} 
                    onChange={(e) => handleFilterChange('type', e.target.value)}
                  >
                    <option value="image">Images</option>
                    <option value="video">Videos</option>
                    <option value="all">All Types</option>
                  </select>
                </div>

                <div className="filter-group">
                  <label htmlFor="search">Search:</label>
                  <input
                    id="search"
                    type="text"
                    value={filters.search}
                    onChange={(e) => setFilters({...filters, search: e.target.value})}
                    placeholder="Search in titles, alt text..."
                  />
                </div>

                <div className="filter-group">
                  <label htmlFor="scrapedPageId">Page ID:</label>
                  <input
                    id="scrapedPageId"
                    type="number"
                    value={filters.scrapedPageId}
                    onChange={(e) => setFilters({...filters, scrapedPageId: e.target.value})}
                    placeholder="Filter by page ID"
                  />
                </div>

                <div className="filter-group">
                  <label htmlFor="limit">Items per page:</label>
                  <select 
                    id="limit"
                    value={filters.limit} 
                    onChange={(e) => handleFilterChange('limit', parseInt(e.target.value))}
                  >
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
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
              <h2>Assets ({totalAssets} total)</h2>
              {loading && <div className="loading-spinner">Loading...</div>}
            </div>

            {error && (
              <div className="error-message">
                <p>{error}</p>
              </div>
            )}

            {!loading && !error && assets.length === 0 && (
              <div className="no-results">
                <p>No assets found matching your criteria.</p>
              </div>
            )}

            {!loading && !error && assets.length > 0 && (
              <>
                <div className="assets-grid">
                  {assets.map(renderAsset)}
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
                  <p>Page {currentPage} of {totalPages} ({totalAssets} total assets)</p>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default Assets;
