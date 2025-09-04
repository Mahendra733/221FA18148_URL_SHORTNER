import React, { useState, useEffect } from 'react';
import './App.css';

const URLShortener = () => {
  const [urls, setUrls] = useState([]);
  const [longUrl, setLongUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [currentPath, setCurrentPath] = useState(window.location.hash.slice(1));

  const adjectives = ['happy', 'bright', 'clever', 'swift', 'bold', 'fresh', 'smooth', 'smart', 'quick', 'cool'];
  const nouns = ['cat', 'dog', 'bird', 'fish', 'tree', 'star', 'moon', 'sun', 'wave', 'rock'];
  
  const makeHumanCode = () => {
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    const num = Math.floor(Math.random() * 99) + 1;
    return `${adj}-${noun}-${num}`;
  };

  const isValidUrl = (string) => {
    try {
      new URL(string.startsWith('http') ? string : `https://${string}`);
      return true;
    } catch (_) {
      return false;
    }
  };

  const createShortUrl = () => {
    if (!longUrl.trim()) {
      alert('Please enter a URL!');
      return;
    }

    if (!isValidUrl(longUrl)) {
      alert('Please enter a valid URL!');
      return;
    }

    const fullUrl = longUrl.startsWith('http') ? longUrl : `https://${longUrl}`;
    const code = customCode.trim() || makeHumanCode();
    
    if (urls.some(url => url.code === code)) {
      alert('This custom code is already taken. Please choose another one.');
      return;
    }

    const newUrl = {
      id: Date.now(),
      long: fullUrl,
      code: code,
      short: `short.ly/${code}`,
      clicks: 0,
      date: new Date().toLocaleDateString(),
      createdAt: new Date()
    };

    setUrls([newUrl, ...urls]);
    setLongUrl('');
    setCustomCode('');
  };

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPath(window.location.hash.slice(1));
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (currentPath && currentPath !== '') {
      const foundUrl = urls.find(url => url.code === currentPath);
      if (foundUrl) {
        setUrls(prevUrls => 
          prevUrls.map(url => 
            url.id === foundUrl.id ? {...url, clicks: url.clicks + 1} : url
          )
        );
        
        const confirmRedirect = window.confirm(
          `You are going to redirect to :\n${foundUrl.long}\n\nClick OK to continue or Cancel to stay.`
        );
        
        if (confirmRedirect) {
          window.open(foundUrl.long, '_blank');
        }
        
        window.location.hash = '';
        setCurrentPath('');
      }
    }
  }, [currentPath, urls]);

  const simulateClick = (id) => {
    setUrls(urls.map(url => 
      url.id === id ? {...url, clicks: url.clicks + 1} : url
    ));
  };

  const copyUrl = async (shortUrl) => {
    try {
      const linkToCopy = `http://localhost:3000#${shortUrl.split('/')[1]}`;
      await navigator.clipboard.writeText(linkToCopy);
      alert('Link copied to clipboard!');
    } catch (err) {
      const textArea = document.createElement('textarea');
      textArea.value = `http://localhost:3000#${shortUrl.split('/')[1]}`;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      alert('Link copied to clipboard!');
    }
  };

  const deleteUrl = (id) => {
    if (window.confirm('Do you want to delete this URL?')) {
      setUrls(urls.filter(url => url.id !== id));
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      createShortUrl();
    }
  };

  return (
    <div className="container">
      <div className="header">
        <h1 className="title">🔗 Smart URL Shortener</h1>
        <p className="subtitle">Creates short URL's for given long url</p>
      </div>

      <div className="form">
        <input
          className="input"
          type="text"
          placeholder="Enter your long url here"
          value={longUrl}
          onChange={(e) => setLongUrl(e.target.value)}
          onKeyPress={handleKeyPress}
        />
        
        <input
          className="input"
          type="text"
          placeholder="If you want to have any custom code , Give"
          value={customCode}
          onChange={(e) => setCustomCode(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
          onKeyPress={handleKeyPress}
        />
        
        <button className="button" onClick={createShortUrl}>
          Create Short URL
        </button>
      </div>

      <div>
        <h3 className="section-title">📋 Your Short Links</h3>
        {urls.length === 0 ? (
          <div className="empty-message">
            <h3>You havent created any URL </h3>
            <p>Enter your first URL above </p>
          </div>
        ) : (
          urls.map(url => (
            <div key={url.id} className="url-card">
              <div 
                className="short-url" 
                onClick={() => {
                  window.location.hash = url.code;
                }}
                title="Click to test redirect"
              >
                https://localhost:3000#{url.code}
              </div>
              
              <div className="long-url">
                 Redirects to: {url.long}
              </div>
              
              <div className="stats">
                <span> Clicks: {url.clicks}</span>
                <span>📅 Created on : {url.date}</span>
              </div>
              
              <div className="button-group">
                <button 
                  className="action-btn copy-btn"
                  onClick={() => copyUrl(url.short)}
                  title="Copy link"
                >
                   Copy Link
                </button>
                
                <button 
                  className="action-btn test-btn"
                  onClick={() => simulateClick(url.id)}
                  title="Simulate  click"
                >
                   Test Click
                </button>
                
                <button 
                  className="action-btn delete-btn"
                  onClick={() => deleteUrl(url.id)}
                  title="Delete this  link"
                >
                   Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {urls.length > 0 && (
        <div className="analytics">
          <h3 className="section-title">📊 Your Analytics</h3>
          <div className="stat-grid">
            <div className="stat-box">
              <div className="stat-number">{urls.length}</div>
              <div className="stat-label">Links Created</div>
            </div>
            <div className="stat-box">
              <div className="stat-number">
                {urls.reduce((total, url) => total + url.clicks, 0)}
              </div>
              <div className="stat-label">Total Clicks</div>
            </div>
            <div className="stat-box">
              <div className="stat-number">
                {urls.length > 0 ? Math.round(urls.reduce((total, url) => total + url.clicks, 0) / urls.length) : 0}
              </div>
              <div className="stat-label">Avg Clicks/Link</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default URLShortener;