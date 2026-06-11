import React from 'react';
import StopWatch from './stopWatch';

export default function App() {
  return (
    <div className="app-container">
      {/* Decorative background blobs for rich depth blurring */}
      <div className="bg-blob blob-purple"></div>
      <div className="bg-blob blob-cyan"></div>
      
      <main className="main-content">
        <header className="app-header">
          <h1>STOP WATCH</h1>
          <p>Precision Session Tracker</p>
        </header>
    
        <StopWatch />
      </main>
    </div>
  );
}