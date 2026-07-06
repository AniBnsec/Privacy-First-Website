import React, { useState, useRef, useEffect } from 'react';
import { scanForMatches } from '../services/ai';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

function Dashboard({ user, onLogout }) {
  const [apiKey, setApiKey] = useState('');
  const [image, setImage] = useState(null);
  const [base64Image, setBase64Image] = useState(null);
  const [fileName, setFileName] = useState('');
  const [targetName, setTargetName] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [toast, setToast] = useState(null); // { type: 'success' | 'error', message: '' }
  const [matches, setMatches] = useState([]);
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    const savedKey = localStorage.getItem('openaiApiKey');
    if (savedKey) setApiKey(savedKey);
  }, []);

  const handleApiKeyChange = (e) => {
    setApiKey(e.target.value);
    localStorage.setItem('openaiApiKey', e.target.value);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImage(e.target.result);
        setBase64Image(e.target.result.split(',')[1]);
        setFileName(file.name.toLowerCase());
        setMatches([]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleScan = async () => {
    if (!base64Image) return;
    setIsScanning(true);
    
    // User's Multi-Model Configuration
    const keys = {
      openai: "",
      groq: "", 
      gemini: "",
      cohere: ""
    };
    const activeModel = 'groq'; // Switched to Groq because OpenAI key returned Unauthorized

    try {
      const results = await scanForMatches(base64Image, keys, activeModel, fileName, targetName);
      setMatches(results);
      showToast('success', `Scan completed. Found ${results.length} potential matches.`);
    } catch (err) {
      console.error(err);
      showToast('error', err.message);
    } finally {
      setIsScanning(false);
    }
  };

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const clearUpload = () => {
    setImage(null);
    setBase64Image(null);
    setFileName('');
    setTargetName('');
    setMatches([]);
    setToast(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const generateReport = () => {
    if (matches.length === 0) return;
    
    const doc = new jsPDF();
    
    // Professional Dark Header Banner
    doc.setFillColor(30, 27, 75);
    doc.rect(0, 0, 210, 45, 'F');
    
    doc.setFontSize(24);
    doc.setTextColor(255, 255, 255);
    doc.text('Digital Identity OSINT Report', 15, 28);
    
    // Add the scanned image to the top right of the PDF report
    if (base64Image) {
      try {
        doc.addImage(`data:image/jpeg;base64,${base64Image}`, 'JPEG', 165, 7, 30, 30);
      } catch (e) {
        console.error('Could not add image to PDF', e);
      }
    }
    
    doc.setFontSize(11);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated Timestamp: ${new Date().toLocaleString()}`, 15, 55);
    doc.text(`Authorized Operator: ${user.email}`, 15, 62);
    
    // Divider line
    doc.setDrawColor(200, 200, 200);
    doc.line(15, 67, 195, 67);
    
    let yPos = 75;
    
    matches.forEach((match, index) => {
      doc.setFontSize(16);
      doc.setTextColor(30, 27, 75);
      doc.setFont(undefined, 'bold');
      doc.text(`Subject Profile: ${match.name}`, 15, yPos);
      doc.setFont(undefined, 'normal');
      
      const tableData = [
        ['Match Confidence', `${(match.confidence * 100).toFixed(1)}%`],
        ['Age Estimate', match.metadata?.age?.toString() || 'N/A'],
        ['Gender', match.metadata?.gender || 'N/A'],
        ['Ethnicity', match.metadata?.ethnicity || 'N/A'],
        ['Location Found', match.metadata?.locationFound || 'N/A'],
      ];
      
      if (match.socials) {
        if (match.socials.instagram && match.socials.instagram !== 'N/A') tableData.push(['Instagram', match.socials.instagram]);
        if (match.socials.facebook && match.socials.facebook !== 'N/A') tableData.push(['Facebook', match.socials.facebook]);
        if (match.socials.linkedin && match.socials.linkedin !== 'N/A') tableData.push(['LinkedIn', match.socials.linkedin]);
        if (match.socials.news && match.socials.news !== 'N/A') tableData.push(['News', match.socials.news]);
        if (match.socials.wikipedia && match.socials.wikipedia !== 'N/A') tableData.push(['Wikipedia', match.socials.wikipedia]);
      }
      
      doc.autoTable({
        startY: yPos + 6,
        head: [['OSINT Data Point', 'Extracted Information']],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: [45, 27, 105], textColor: [255, 255, 255], fontStyle: 'bold' },
        bodyStyles: { textColor: [50, 50, 50] },
        alternateRowStyles: { fillColor: [245, 245, 250] },
        styles: { fontSize: 11, cellPadding: 6 },
        margin: { left: 15, right: 15 }
      });
      
      yPos = doc.lastAutoTable.finalY + 25;
      
      if (yPos > 240) {
        doc.addPage();
        yPos = 25;
      }
    });
    
    doc.save(`OSINT_Dossier_${Date.now()}.pdf`);
  };

  return (
    <div id="app-section" className="section">
      {/* Toast Notification System */}
      {toast && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          backgroundColor: toast.type === 'success' ? '#2e7d32' : '#d32f2f',
          color: 'white',
          padding: '15px 20px',
          borderRadius: '4px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
          zIndex: 9999,
          fontSize: '14px',
          fontFamily: 'sans-serif',
          animation: 'fadeIn 0.3s ease-in-out'
        }}>
          {toast.message}
        </div>
      )}

      <header className="app-header">
        <h1>Digital Identity Monitor</h1>
        <div className="user-info">
          <span id="user-email">{user.email}</span>
          <button onClick={onLogout}>Logout</button>
        </div>
      </header>
      
      <div className="upload-section">
        <h2>Upload Face Photo</h2>
        
        {!image ? (
          <div className="upload-area" onClick={() => fileInputRef.current.click()}>
            <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" style={{ display: 'none' }} />
            <div className="upload-content">
              <svg className="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7,10 12,15 17,10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              <p>Click to upload your face photo</p>
              <p className="upload-hint">Supports JPG, PNG, and other image formats</p>
            </div>
          </div>
        ) : (
          <div className="upload-preview">
            <img src={image} alt="Preview" style={{ maxWidth: '300px', borderRadius: '8px', marginBottom: '15px' }} />

            <div className="preview-actions">
              <button onClick={handleScan} disabled={isScanning}>
                {isScanning ? 'Scanning...' : 'Scan for Matches'}
              </button>
              <button onClick={clearUpload} disabled={isScanning}>Clear</button>
            </div>
          </div>
        )}
      </div>
      
      <div className="dashboard-section">
        <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>Scan Results</h2>
          {matches.length > 0 && (
            <button id="generate-report" onClick={generateReport}>
              Download PDF Report
            </button>
          )}
        </div>
        
        <div className="scan-results">
          {matches.length === 0 && !isScanning ? (
            <div className="no-results">Upload a photo and click scan to see potential matches across the web.</div>
          ) : isScanning ? (
            <div className="no-results">Scanning neural networks...</div>
          ) : (
            matches.map((match, idx) => (
              <div key={idx} className="match-item">
                <div className="match-header">
                  <span className="match-id">{match.name}</span>
                  <span className="confidence-score high">{(match.confidence * 100).toFixed(1)}% Match</span>
                </div>
                <div className="match-details">
                  <p><strong>Age:</strong> {match.metadata?.age || 'N/A'}</p>
                  <p><strong>Gender:</strong> {match.metadata?.gender || 'N/A'}</p>
                  <p><strong>Ethnicity:</strong> {match.metadata?.ethnicity || 'N/A'}</p>
                  <p><strong>Found At:</strong> <span style={{color: '#10b981'}}>{match.metadata?.locationFound || 'Internet Web Index'}</span></p>
                </div>
                
                {match.socials && (
                  <div className="match-socials">
                    <h4>Identified Profiles:</h4>
                    <div className="social-links">
                      {match.socials.instagram && match.socials.instagram !== 'N/A' && (
                        <a href={match.socials.instagram} target="_blank" rel="noreferrer" className="social-btn instagram">
                          <i className="fa-brands fa-instagram"></i> Instagram
                        </a>
                      )}
                      {match.socials.facebook && match.socials.facebook !== 'N/A' && (
                        <a href={match.socials.facebook} target="_blank" rel="noreferrer" className="social-btn facebook">
                          <i className="fa-brands fa-facebook"></i> Facebook
                        </a>
                      )}
                      {match.socials.linkedin && match.socials.linkedin !== 'N/A' && (
                        <a href={match.socials.linkedin} target="_blank" rel="noreferrer" className="social-btn linkedin">
                          <i className="fa-brands fa-linkedin"></i> LinkedIn
                        </a>
                      )}
                      {match.socials.news && match.socials.news !== 'N/A' && (
                        <a href={match.socials.news} target="_blank" rel="noreferrer" className="social-btn news" style={{ background: 'linear-gradient(135deg, #2c3e50, #34495e)' }}>
                          <i className="fa-solid fa-newspaper"></i> News
                        </a>
                      )}
                      {match.socials.wikipedia && match.socials.wikipedia !== 'N/A' && (
                        <a href={match.socials.wikipedia} target="_blank" rel="noreferrer" className="social-btn" style={{ background: 'linear-gradient(135deg, #7f8c8d, #95a5a6)', color: 'white', padding: '8px 15px', borderRadius: '8px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' }}>
                          <i className="fa-brands fa-wikipedia-w"></i> Wikipedia
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
