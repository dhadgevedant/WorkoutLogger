import { useState, useEffect, useRef } from 'react';
import { X, Play, Pause, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';

const STATUS_COLORS = {
  Excellet: 'bg-green-100 text-green-700 border-green-200 hover:bg-green-200',
  Good: 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200',
  Avg: 'bg-yellow-100 text-yellow-700 border-yellow-200 hover:bg-yellow-200',
  Bad: 'bg-red-100 text-red-700 border-red-200 hover:bg-red-200',
  None: 'bg-accent text-muted-foreground border-border hover:bg-accent/80'
};

export function AddExerciseModal({ isOpen, onClose, onSave, initialData = null }) {
  const [formData, setFormData] = useState({
    Phase: 'Workout',
    'Exercise Name': '',
    'Description / Tips': '',
    Timestamp: '',
    'Target Reps': '',
    'Video File': '',
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        Phase: 'Workout',
        'Exercise Name': '',
        'Description / Tips': '',
        Timestamp: '',
        'Target Reps': '',
        'Video File': '',
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleSelectVideo = async () => {
    if (window.electronAPI && window.electronAPI.selectVideo) {
      const filePath = await window.electronAPI.selectVideo();
      if (filePath) {
        setFormData({ ...formData, 'Video File': filePath });
      }
    }
  };

  const inputClass = "w-full px-4 py-2.5 bg-accent/40 border border-transparent hover:bg-accent/60 focus:bg-background focus:border-border rounded-xl text-sm transition-all focus:outline-none focus:ring-4 focus:ring-accent/50";

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="bg-card w-full max-w-md rounded-[24px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-border/50">
        <div className="flex justify-between items-center p-6 border-b border-border/50">
          <h2 className="text-lg font-semibold tracking-tight">{initialData ? 'Edit Exercise' : 'Add Exercise'}</h2>
          <button onClick={onClose} className="p-1.5 text-muted-foreground hover:bg-accent/80 hover:text-foreground rounded-full transition-colors cursor-pointer">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-1">Phase</label>
            <select
              value={formData.Phase}
              onChange={(e) => setFormData({...formData, Phase: e.target.value})}
              className={inputClass}
            >
              <option value="Warm-up">Warm-up</option>
              <option value="Workout">Workout</option>
              <option value="Cool-down">Cool-down</option>
            </select>
          </div>
          
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-1">Exercise Name *</label>
            <input
              required
              type="text"
              value={formData['Exercise Name']}
              onChange={(e) => setFormData({...formData, 'Exercise Name': e.target.value})}
              className={inputClass}
              placeholder="e.g., Barbell Squat"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-1">Description / Tips</label>
            <textarea
              value={formData['Description / Tips']}
              onChange={(e) => setFormData({...formData, 'Description / Tips': e.target.value})}
              className={`${inputClass} resize-none h-24`}
              placeholder="Focus on form..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-1">Timestamp</label>
              <input
                type="text"
                value={formData.Timestamp}
                onChange={(e) => setFormData({...formData, Timestamp: e.target.value})}
                className={inputClass}
                placeholder="e.g., 00:05:30"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-1">Target Reps</label>
              <input
                type="text"
                value={formData['Target Reps']}
                onChange={(e) => setFormData({...formData, 'Target Reps': e.target.value})}
                className={inputClass}
                placeholder="e.g., 3x10"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-1">Video Reference</label>
            <div className="flex gap-2 items-center">
              <button 
                type="button" 
                onClick={handleSelectVideo}
                className="px-4 py-2 bg-accent hover:bg-accent/80 text-foreground font-medium rounded-lg text-sm transition-colors cursor-pointer"
              >
                Upload Video
              </button>
              {formData['Video File'] && (
                <span className="text-xs text-muted-foreground truncate max-w-[200px]" title={formData['Video File']}>
                  ...{formData['Video File'].slice(-20)}
                </span>
              )}
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-5 py-2.5 font-medium text-muted-foreground hover:text-foreground hover:bg-accent/80 rounded-xl transition-colors cursor-pointer text-sm">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2.5 bg-foreground text-background hover:bg-foreground/90 font-semibold rounded-xl transition-colors shadow-sm cursor-pointer text-sm">
              {initialData ? 'Save Changes' : 'Add Exercise'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function FocusTimerModal({ isOpen, onClose, exercise, onComplete, onNext, onPrev }) {
  const [timeLeft, setTimeLeft] = useState(40); // Default 40s
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState('interval'); // 'interval', 'rest', 'stopwatch'
  const videoRef = useRef(null);
  
  // Stopwatch uses count up, interval/rest uses count down
  const isCountdown = mode !== 'stopwatch';

  const [isTransitioning, setIsTransitioning] = useState(false);

  // Reset timer state when exercise changes
  useEffect(() => {
    setIsRunning(false);
    if (mode === 'interval') setTimeLeft(40);
    if (mode === 'rest') setTimeLeft(20);
    if (mode === 'stopwatch') setTimeLeft(0);
  }, [exercise, mode]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!videoRef.current) return;
      
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (videoRef.current.paused) {
          videoRef.current.play();
        } else {
          videoRef.current.pause();
        }
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        videoRef.current.currentTime += 5;
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        videoRef.current.currentTime -= 5;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
  
  useEffect(() => {
    let interval = null;
    if (isRunning) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (isCountdown) {
            if (prev <= 1) {
              setIsRunning(false);
              return 0;
            }
            return prev - 1;
          } else {
            return prev + 1;
          }
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRunning, isCountdown]);

  if (!isOpen) return null;

  const handleModeChange = (newMode) => {
    setMode(newMode);
    setIsRunning(false);
    if (newMode === 'interval') setTimeLeft(40);
    if (newMode === 'rest') setTimeLeft(20);
    if (newMode === 'stopwatch') setTimeLeft(0);
  };

  const resetTimer = () => {
    setIsRunning(false);
    handleModeChange(mode);
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleTransition = (callback) => {
    if (!callback) return;
    setIsTransitioning(true);
    setTimeout(() => {
      callback();
      // Wait a tiny bit before removing transition state so React renders the new state first
      setTimeout(() => setIsTransitioning(false), 50);
    }, 250); // 250ms fade out duration
  };

  const hasVideo = !!exercise['Video File'];

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div 
        className={`bg-card w-full ${hasVideo ? 'w-[95vw] max-w-6xl max-h-[90vh]' : 'max-w-sm'} rounded-[24px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] overflow-hidden animate-in fade-in zoom-in-95 duration-300 border border-border/50 flex flex-col transition-all ease-in-out`}
      >
        <div className={`flex flex-col h-full w-full transition-all duration-250 ease-in-out ${isTransitioning ? 'opacity-0 scale-[0.98]' : 'opacity-100 scale-100'}`}>
          <div className="w-full flex justify-between items-center p-6 border-b border-border/50 shrink-0">
            <div className="flex flex-col flex-1">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{exercise.Phase}</span>
              <h2 className="text-lg font-semibold tracking-tight leading-none mt-1 truncate max-w-[400px]">{exercise['Exercise Name']}</h2>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-accent/40 rounded-full p-1 border border-border/50 mr-2">
                <button onClick={() => handleTransition(onPrev)} disabled={!onPrev || isTransitioning} className="p-1 text-muted-foreground hover:bg-background hover:text-foreground rounded-full transition-colors disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer">
                  <ChevronLeft size={18} />
                </button>
                <button onClick={() => handleTransition(onNext)} disabled={!onNext || isTransitioning} className="p-1 text-muted-foreground hover:bg-background hover:text-foreground rounded-full transition-colors disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer">
                  <ChevronRight size={18} />
                </button>
              </div>
              <button onClick={onClose} className="p-1.5 text-muted-foreground hover:bg-accent/80 hover:text-foreground rounded-full transition-colors cursor-pointer">
                <X size={18} />
              </button>
            </div>
          </div>
          
          <div className={`flex flex-col md:flex-row w-full ${hasVideo ? 'divide-y md:divide-y-0 md:divide-x divide-border/50 overflow-y-auto' : ''}`}>
            
            {hasVideo && (
              <div className="flex-1 p-6 flex flex-col items-center justify-center bg-accent/5 overflow-hidden">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-6 shrink-0 w-full text-left">Workout Video</h3>
                <div className="relative w-full max-w-full aspect-video rounded-2xl overflow-hidden bg-black/10 border border-border/50 shadow-lg shrink-0">
                  <video 
                    ref={videoRef}
                    src={`local-video://${exercise['Video File']}`}
                    controls
                    className="absolute inset-0 w-full h-full object-cover"
                  >
                    Your browser does not support the video tag.
                  </video>
                </div>
              </div>
            )}

            <div className={`p-8 flex flex-col items-center shrink-0 overflow-y-auto ${hasVideo ? 'md:w-[380px]' : 'w-full'}`}>
              {exercise['Target Reps'] && (
                <p className="text-sm font-medium text-muted-foreground mb-6 bg-accent/40 px-3 py-1 rounded-lg">Target: {exercise['Target Reps']}</p>
              )}

              <div className="flex bg-accent/40 p-1 rounded-xl mb-8 w-full justify-center shrink-0">
                <TimerModeBtn active={mode === 'interval'} onClick={() => handleModeChange('interval')} label="40s" />
                <TimerModeBtn active={mode === 'rest'} onClick={() => handleModeChange('rest')} label="20s" />
                <TimerModeBtn active={mode === 'stopwatch'} onClick={() => handleModeChange('stopwatch')} label="Stopwatch" />
              </div>

              <div className="relative w-56 h-56 flex items-center justify-center mb-8 shrink-0">
                <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                  <circle cx="112" cy="112" r="104" className="stroke-accent/50" strokeWidth="6" fill="none" />
                  <circle 
                    cx="112" 
                    cy="112" 
                    r="104" 
                    className="stroke-primary transition-all duration-1000 ease-linear" 
                    strokeWidth="6" 
                    fill="none" 
                    strokeDasharray="653" 
                    strokeDashoffset={isCountdown ? 653 - (653 * timeLeft) / (mode === 'interval' ? 40 : 20) : 0} 
                    strokeLinecap="round"
                  />
                </svg>
                <div className="text-6xl font-semibold tabular-nums z-10 tracking-tighter text-foreground">{formatTime(timeLeft)}</div>
              </div>

              <div className="flex gap-4 mb-2 shrink-0">
                <button 
                  onClick={() => setIsRunning(!isRunning)}
                  className="w-16 h-16 bg-foreground text-background rounded-full flex items-center justify-center hover:bg-foreground/90 transition-all cursor-pointer shadow-sm"
                >
                  {isRunning ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="ml-1" />}
                </button>
                <button 
                  onClick={resetTimer}
                  className="w-16 h-16 bg-accent/60 text-foreground rounded-full flex items-center justify-center hover:bg-accent transition-all cursor-pointer"
                >
                  <RotateCcw size={24} />
                </button>
              </div>
            </div>
          </div>

          {exercise.Phase === 'Workout' && (
            <div className="w-full p-6 border-t border-border/50 bg-accent/10 shrink-0">
              <p className="text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Log this set</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {['Excellet', 'Good', 'Avg', 'Bad'].map(s => (
                  <button
                    key={s}
                    onClick={() => onComplete(s)}
                    className={`py-2.5 rounded-xl text-sm font-semibold border border-transparent transition-colors cursor-pointer ${STATUS_COLORS[s]} hover:shadow-sm`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {onNext && (
            <div className="w-full p-4 border-t border-border/50 bg-background flex justify-center shrink-0">
              <button
                onClick={() => handleTransition(onNext)}
                disabled={isTransitioning}
                className="px-8 py-3 bg-foreground text-background font-semibold rounded-xl text-sm transition-all hover:bg-foreground/90 shadow-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                Go to Next Exercise
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TimerModeBtn({ active, onClick, label }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer flex-1 ${
        active ? 'bg-background shadow-sm text-foreground ring-1 ring-border/50' : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
      }`}
    >
      {label}
    </button>
  );
}
