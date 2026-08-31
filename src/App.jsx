import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Activity, CalendarDays, ListOrdered, BarChart3, Plus } from 'lucide-react';
import DailyLog from './components/DailyLog';
import CalendarView from './components/CalendarView';
import RoutineMatrix from './components/RoutineMatrix';
import AnalyticsView from './components/AnalyticsView';
import { AddExerciseModal } from './components/Modals';

function App() {
  const [activeTab, setActiveTab] = useState('daily');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [workouts, setWorkouts] = useState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const loadWorkouts = async () => {
    if (window.electronAPI) {
      const data = await window.electronAPI.getWorkouts();
      setWorkouts(data);
    }
  };

  useEffect(() => {
    loadWorkouts();
  }, []);

  const handleAddExercise = async (exercise) => {
    if (window.electronAPI) {
      await window.electronAPI.addExercise(exercise);
      loadWorkouts();
    }
    setIsAddModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans flex flex-col">
      {/* Top Navigation */}
      <header className="border-b border-border bg-background px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-primary text-primary-foreground flex items-center justify-center shadow-sm">
            <Activity size={18} />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Workout Logger</h1>
        </div>
        
        <nav className="flex items-center gap-1.5">
          <TabButton 
            active={activeTab === 'daily'} 
            onClick={() => setActiveTab('daily')} 
            icon={<Activity size={16} />} 
            label="Daily Log" 
          />
          <TabButton 
            active={activeTab === 'calendar'} 
            onClick={() => setActiveTab('calendar')} 
            icon={<CalendarDays size={16} />} 
            label="Calendar" 
          />
          <TabButton 
            active={activeTab === 'routine'} 
            onClick={() => setActiveTab('routine')} 
            icon={<ListOrdered size={16} />} 
            label="Routine" 
          />
          <TabButton 
            active={activeTab === 'analytics'} 
            onClick={() => setActiveTab('analytics')} 
            icon={<BarChart3 size={16} />} 
            label="Analytics" 
          />
        </nav>

        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2.5 rounded-md text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-sm hover:shadow"
        >
          <Plus size={18} />
          <span>Add Exercise</span>
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto p-6 md:p-8 max-w-7xl mx-auto w-full">
        {activeTab === 'daily' && (
          <DailyLog 
            date={currentDate} 
            setDate={setCurrentDate} 
            workouts={workouts} 
            reloadWorkouts={loadWorkouts} 
          />
        )}
        {activeTab === 'calendar' && (
          <CalendarView 
            workouts={workouts} 
            onSelectDate={(date) => {
              setCurrentDate(date);
              setActiveTab('daily');
            }} 
          />
        )}
        {activeTab === 'routine' && (
          <RoutineMatrix 
            workouts={workouts} 
            reloadWorkouts={loadWorkouts} 
          />
        )}
        {activeTab === 'analytics' && (
          <AnalyticsView 
            workouts={workouts} 
            date={currentDate} 
          />
        )}
      </main>

      <AddExerciseModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onSave={handleAddExercise} 
      />
    </div>
  );
}

function TabButton({ active, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all cursor-pointer ${
        active 
          ? 'bg-accent text-accent-foreground shadow-sm ring-1 ring-border' 
          : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

export default App;
