import { format, addDays, subDays, isToday, parseISO } from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Timer, CheckCircle2, Circle } from 'lucide-react';
import { FocusTimerModal } from './Modals';
import { useState } from 'react';

const STATUS_COLORS = {
  Excellet: 'bg-green-100 text-green-700 border-green-200 hover:bg-green-200',
  Good: 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200',
  Avg: 'bg-yellow-100 text-yellow-700 border-yellow-200 hover:bg-yellow-200',
  Bad: 'bg-red-100 text-red-700 border-red-200 hover:bg-red-200',
  None: 'bg-accent text-muted-foreground border-border hover:bg-accent/80'
};

export default function DailyLog({ date, setDate, workouts, reloadWorkouts }) {
  const dateString = format(date, 'yyyy-MM-dd');
  const [activeTimerExercise, setActiveTimerExercise] = useState(null);
  
  // Derived state for KPIs
  const trackedCount = workouts.filter(w => w[dateString] && w[dateString] !== 'None' && w[dateString] !== '').length;
  const workoutPhaseCount = workouts.filter(w => w.Phase === 'Workout').length;
  const completionPercentage = workoutPhaseCount > 0 ? Math.round((trackedCount / workoutPhaseCount) * 100) : 0;
  
  const phasesCount = workouts.reduce((acc, w) => {
    acc[w.Phase] = (acc[w.Phase] || 0) + 1;
    return acc;
  }, {});

  const handleStatusChange = async (id, status) => {
    if (window.electronAPI) {
      await window.electronAPI.recordStatus(id, dateString, status);
      reloadWorkouts();
    }
  };

  const handleTimerComplete = (status) => {
    if (activeTimerExercise && status) {
      handleStatusChange(activeTimerExercise.ID, status);
    }
    setActiveTimerExercise(null);
  };

  const getStatus = (exercise) => {
    return exercise[dateString] || 'None';
  };

  return (
    <div className="space-y-6">
      {/* Date Navigation */}
      <div className="flex items-center justify-between bg-card p-4 rounded-xl border border-border">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setDate(subDays(date, 1))}
            className="p-2 hover:bg-accent rounded-md cursor-pointer text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="flex flex-col items-center min-w-[150px]">
            <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              {format(date, 'EEEE')}
            </span>
            <h2 className="text-xl font-semibold">{format(date, 'MMM d, yyyy')}</h2>
          </div>
          <button 
            onClick={() => setDate(addDays(date, 1))}
            className="p-2 hover:bg-accent rounded-md cursor-pointer text-muted-foreground hover:text-foreground"
          >
            <ChevronRight size={20} />
          </button>
        </div>
        <div className="flex items-center gap-3">
          <input 
            type="date" 
            value={dateString}
            onChange={(e) => setDate(parseISO(e.target.value))}
            className="px-3 py-2 border border-border rounded-md bg-background text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <button 
            onClick={() => setDate(new Date())}
            disabled={isToday(date)}
            className="px-4 py-2 bg-accent text-accent-foreground rounded-md text-sm font-medium hover:bg-accent/80 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
          >
            Today
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <KPICard title="Tracked" value={`${trackedCount} / ${workoutPhaseCount}`} subtitle="exercises" />
        <KPICard title="Completion" value={`${completionPercentage}%`} subtitle="of daily routine" />
        <KPICard 
          title="Phases" 
          value={workouts.length.toString()} 
          subtitle={`${phasesCount['Warm-up'] || 0}W • ${phasesCount['Workout'] || 0}O • ${phasesCount['Cool-down'] || 0}C`} 
        />
        <KPICard title="Consistency" value="--" subtitle="monthly avg (WIP)" />
      </div>

      {/* Exercise List */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="p-4 border-b border-border bg-accent/50 flex justify-between items-center">
          <h3 className="font-semibold text-lg">Today's Routine</h3>
        </div>
        <div className="divide-y divide-border">
          {workouts.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No exercises added yet. Start by adding an exercise to your routine.
            </div>
          ) : (
            workouts.map((exercise) => (
              <ExerciseRow 
                key={exercise.ID} 
                exercise={exercise} 
                status={getStatus(exercise)}
                onStatusChange={(status) => handleStatusChange(exercise.ID, status)}
                onOpenTimer={() => setActiveTimerExercise(exercise)}
              />
            ))
          )}
        </div>
      </div>

      {activeTimerExercise && (
        <FocusTimerModal 
          isOpen={!!activeTimerExercise} 
          onClose={() => setActiveTimerExercise(null)}
          exercise={activeTimerExercise}
          onComplete={handleTimerComplete}
          onNext={workouts.findIndex(w => w.ID === activeTimerExercise.ID) < workouts.length - 1 ? () => setActiveTimerExercise(workouts[workouts.findIndex(w => w.ID === activeTimerExercise.ID) + 1]) : null}
          onPrev={workouts.findIndex(w => w.ID === activeTimerExercise.ID) > 0 ? () => setActiveTimerExercise(workouts[workouts.findIndex(w => w.ID === activeTimerExercise.ID) - 1]) : null}
        />
      )}
    </div>
  );
}

function KPICard({ title, value, subtitle }) {
  return (
    <div className="bg-card p-4 rounded-xl border border-border flex flex-col justify-center">
      <h4 className="text-sm font-medium text-muted-foreground mb-1">{title}</h4>
      <div className="text-2xl font-bold tracking-tight">{value}</div>
      <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
    </div>
  );
}

function ExerciseRow({ exercise, status, onStatusChange, onOpenTimer }) {
  const isWorkout = exercise.Phase === 'Workout';

  return (
    <div className={`p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${status !== 'None' && status !== '' ? 'bg-accent/20' : ''}`}>
      <div className="flex items-start gap-3 flex-1">
        <div className="mt-1 flex-shrink-0">
          {status !== 'None' && status !== '' ? (
            <CheckCircle2 size={20} className="text-primary" />
          ) : (
            <Circle size={20} className="text-muted-foreground" />
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              exercise.Phase === 'Warm-up' ? 'bg-orange-100 text-orange-700' :
              exercise.Phase === 'Cool-down' ? 'bg-blue-100 text-blue-700' :
              'bg-primary/10 text-primary'
            }`}>
              {exercise.Phase}
            </span>
            <h4 className="font-medium text-foreground">{exercise['Exercise Name']}</h4>
          </div>
          {exercise['Description / Tips'] && (
            <p className="text-sm text-muted-foreground line-clamp-1">{exercise['Description / Tips']}</p>
          )}
          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground font-medium">
            {exercise.Timestamp && <span>⏱ {exercise.Timestamp}</span>}
            {exercise['Target Reps'] && <span>🎯 {exercise['Target Reps']}</span>}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {isWorkout ? (
          <div className="flex gap-1.5">
            {['Excellet', 'Good', 'Avg', 'Bad'].map(s => (
              <button
                key={s}
                onClick={() => onStatusChange(s === status ? 'None' : s)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold border cursor-pointer transition-colors ${
                  status === s ? STATUS_COLORS[s] : 'bg-background text-muted-foreground border-border hover:bg-accent'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        ) : (
          <span className="text-xs text-muted-foreground italic px-3 py-1.5">Informational</span>
        )}
        
        <button 
          onClick={onOpenTimer}
          className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-md cursor-pointer transition-colors"
          title="Open Focus Timer"
        >
          <Timer size={18} />
        </button>
      </div>
    </div>
  );
}
