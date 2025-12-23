import React, { useState, useEffect, useRef, useCallback } from 'react';
import { FaPlay, FaPause, FaRedo, FaHourglassHalf } from 'react-icons/fa';
import './CountdownTimer.css';

interface TimeInput {
  minutes: number;
  seconds: number;
}

const CountdownTimer: React.FC = () => {

  const [timeLeft, setTimeLeft] = useState<number>(600); 
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isComplete, setIsComplete] = useState<boolean>(false);
  const [customTime, setCustomTime] = useState<TimeInput>({ minutes: 10, seconds: 0 });
  const [progress, setProgress] = useState<number>(100);
  
  const timerRef = useRef<number | null>(null);
  const totalTimeRef = useRef<number>(600);
  
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const calculateProgress = (current: number, total: number): number => {
    return (current / total) * 100;
  };

  const startTimer = useCallback(() => {
    if (timeLeft <= 0) return;
    
    setIsRunning(true);
    setIsComplete(false);
    
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          setIsRunning(false);
          setIsComplete(true);
          return 0;
        }
        const newTime = prev - 1;
        setProgress(calculateProgress(newTime, totalTimeRef.current));
        return newTime;
      });
    }, 1000);
  }, [timeLeft]);

  const pauseTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setIsRunning(false);
  };

  const resetTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    const totalSeconds = totalTimeRef.current;
    setTimeLeft(totalSeconds);
    setProgress(100);
    setIsRunning(false);
    setIsComplete(false);
  };

  const setCustomTimer = () => {
    const totalSeconds = (customTime.minutes * 60) + customTime.seconds;
    if (totalSeconds <= 0) return;
    
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    totalTimeRef.current = totalSeconds;
    setTimeLeft(totalSeconds);
    setProgress(100);
    setIsRunning(false);
    setIsComplete(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, field: keyof TimeInput) => {
    const value = parseInt(e.target.value) || 0;
    setCustomTime(prev => ({
      ...prev,
      [field]: Math.min(field === 'minutes' ? 99 : 59, Math.max(0, value))
    }));
  };

  const quickSetTime = (minutes: number, seconds: number = 0) => {
    const totalSeconds = (minutes * 60) + seconds;
    totalTimeRef.current = totalSeconds;
    setTimeLeft(totalSeconds);
    setProgress(100);
    setIsRunning(false);
    setIsComplete(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const timerClass = isComplete 
    ? 'timer-complete' 
    : timeLeft <= 30 
      ? 'timer-warning' 
      : '';

  return (
    <div className="countdown-container">
      <div className="countdown-card">
        <header className="countdown-header">
          <FaHourglassHalf className="header-icon" />
          <h1>Countdown Timer</h1>
        </header>

        <div className={`timer-display ${timerClass}`}>
          <div className="timer-circle">
            <svg className="progress-ring" viewBox="0 0 100 100">
              <circle 
                className="progress-ring-circle" 
                stroke="var(--primary-color)" 
                strokeWidth="4" 
                fill="transparent" 
                r="45" 
                cx="50" 
                cy="50"
                style={{
                  strokeDasharray: `${2 * Math.PI * 45}`,
                  strokeDashoffset: `${2 * Math.PI * 45 * (1 - progress / 100)}`,
                  transition: 'stroke-dashoffset 0.5s ease'
                }}
              />
            </svg>
            <div className="timer-text">
              <span className="time-digits">{formatTime(timeLeft)}</span>
              <div className="time-label">
                {isComplete ? 'TIME\'S UP!' : 'COUNTDOWN'}
              </div>
            </div>
          </div>
          
          {isComplete && (
            <div className="completion-animation">
              <div className="confetti"></div>
              <div className="confetti"></div>
              <div className="confetti"></div>
              <div className="confetti"></div>
              <div className="confetti"></div>
            </div>
          )}
        </div>

        <div className="timer-controls">
          <button
            onClick={isRunning ? pauseTimer : startTimer}
            className={`control-btn ${isRunning ? 'pause-btn' : 'start-btn'}`}
            disabled={timeLeft === 0 && !isComplete}
          >
            {isRunning ? (
              <>
                <FaPause /> Pause
              </>
            ) : (
              <>
                <FaPlay /> Start
              </>
            )}
          </button>
          
          <button
            onClick={resetTimer}
            className="control-btn reset-btn"
          >
            <FaRedo /> Reset
          </button>
        </div>

        <div className="quick-set-buttons">
          <h3>Quick Set:</h3>
          <div className="quick-buttons">
            {[
              { label: '1 min', min: 1, sec: 0 },
              { label: '5 min', min: 5, sec: 0 },
              { label: '10 min', min: 10, sec: 0 },
              { label: '15 min', min: 15, sec: 0 },
              { label: '30 sec', min: 0, sec: 30 }
            ].map((item) => (
              <button
                key={item.label}
                onClick={() => quickSetTime(item.min, item.sec)}
                className="quick-btn"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="custom-time">
          <h3>Set Custom Time:</h3>
          <div className="time-inputs">
            <div className="input-group">
              <label>Minutes</label>
              <input
                type="number"
                min="0"
                max="99"
                value={customTime.minutes}
                onChange={(e) => handleInputChange(e, 'minutes')}
                className="time-input"
              />
            </div>
            <div className="input-group">
              <label>Seconds</label>
              <input
                type="number"
                min="0"
                max="59"
                value={customTime.seconds}
                onChange={(e) => handleInputChange(e, 'seconds')}
                className="time-input"
              />
            </div>
            <button
              onClick={setCustomTimer}
              className="set-time-btn"
            >
              Set Timer
            </button>
          </div>
        </div>

        <div className="timer-status">
          <div className={`status-indicator ${isRunning ? 'running' : 'paused'}`}>
            <div className="status-dot"></div>
            <span>
              {isComplete 
                ? 'Timer Complete!' 
                : isRunning 
                  ? 'Running...' 
                  : 'Paused'}
            </span>
          </div>
          <div className="time-remaining">
            Remaining: {formatTime(timeLeft)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CountdownTimer;