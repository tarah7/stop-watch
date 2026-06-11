import React, { useState, useEffect, useRef } from 'react';

export default function StopWatch() {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState([]);

  const intervalRef = useRef(null);
  const startTimeRef = useRef(0);
  const elapsedTimeRef = useRef(0);
  const lapContainerRef = useRef(null);

  // Handle Start / Pause
  useEffect(() => {
    if (isRunning) {
      // Use performance.now() or Date.now() for high-precision timestamping
      startTimeRef.current = Date.now() - elapsedTimeRef.current;
      
      intervalRef.current = setInterval(() => {
        const currentElapsed = Date.now() - startTimeRef.current;
        setTime(currentElapsed);
        elapsedTimeRef.current = currentElapsed;
      }, 10); // Update every ~10ms for smooth millisecond rendering
    } else {
      clearInterval(intervalRef.current);
    }

    // Cleanup interval on unmount
    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  // Auto-scroll to the top of laps when a new lap is added
  useEffect(() => {
    if (lapContainerRef.current) {
      lapContainerRef.current.scrollTop = 0;
    }
  }, [laps]);

  const handleStart = () => setIsRunning(true);
  const handlePause = () => setIsRunning(false);

  const handleReset = () => {
    setIsRunning(false);
    setTime(0);
    elapsedTimeRef.current = 0;
    setLaps([]);
  };

  const handleLap = () => {
    if (time === 0) return;
    
    // Calculate split time if there are prior laps
    const previousLapTotal = laps.length > 0 ? laps[0].rawTime : 0;
    const lapSplit = time - previousLapTotal;

    const newLap = {
      id: Date.now(),
      lapNumber: laps.length + 1,
      displayTime: formatTime(time),
      splitTime: formatTime(lapSplit),
      rawTime: time
    };

    // Unshift to keep the latest lap at the top of the view
    setLaps((prevLaps) => [newLap, ...prevLaps]);
  };

  // Helper function to format time strings cleanly
  const formatTime = (totalMilliseconds) => {
    let hours = Math.floor(totalMilliseconds / 3600000);
    let minutes = Math.floor((totalMilliseconds % 3600000) / 60000);
    let seconds = Math.floor((totalMilliseconds % 60000) / 1000);
    let ms = Math.floor((totalMilliseconds % 1000) / 10);

    const pad = (num) => String(num).padStart(2, '0');

    return {
      hours: pad(hours),
      minutes: pad(minutes),
      seconds: pad(seconds),
      ms: pad(ms),
    };
  };

  const formatted = formatTime(time);

  return (
    <div className="stopwatch-card">
      {/* Status Bar Indicator */}
      <div className="status-container">
        <span className={`status-dot ${isRunning ? 'running' : 'paused'}`}></span>
        <span className="status-text">{isRunning ? 'Running' : 'Paused'}</span>
      </div>

      {/* Main Digital Display */}
      <div className={`timer-display ${isRunning ? 'pulse-glow' : ''}`}>
        <span className="time-segment">{formatted.hours}</span>
        <span className="time-colon">:</span>
        <span className="time-segment">{formatted.minutes}</span>
        <span className="time-colon">:</span>
        <span className="time-segment">{formatted.seconds}</span>
        <span className="time-colon-ms">:</span>
        <span className="time-ms">{formatted.ms}</span>
      </div>

      {/* Control Actions */}
      <div className="controls-grid">
        {!isRunning ? (
          <button 
            onClick={handleStart} 
            className="btn btn-start" 
            aria-label="Start Stopwatch"
          >
            Start
          </button>
        ) : (
          <button 
            onClick={handlePause} 
            className="btn btn-pause" 
            aria-label="Pause Stopwatch"
          >
            Pause
          </button>
        )}

        <button 
          onClick={handleLap} 
          disabled={!isRunning} 
          className="btn btn-lap" 
          aria-label="Record Lap"
        >
          Lap🏁
        </button>

        <button 
          onClick={handleReset} 
          className="btn btn-reset" 
          aria-label="Reset Stopwatch"
        >
          Reset
        </button>
      </div>

      {/* Laps Ledger */}
      {laps.length > 0 && (
        <div className="laps-section">
          <div className="laps-header">
            <span>Lap🏁</span>
            <span>Split</span>
            <span>Total</span>
          </div>
          <div className="laps-list" ref={lapContainerRef}>
            {laps.map((lap, index) => (
              <div 
                key={lap.id} 
                className={`lap-row ${index === 0 ? 'latest-lap' : ''}`}
              >
                <span className="lap-index">#{String(lap.lapNumber).padStart(2, '0')}</span>
                <span className="lap-split">+{lap.splitTime.minutes}:{lap.splitTime.seconds}.{lap.splitTime.ms}</span>
                <span className="lap-total">{lap.displayTime.minutes}:{lap.displayTime.seconds}.{lap.displayTime.ms}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}