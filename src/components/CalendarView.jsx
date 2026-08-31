import { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, addMonths, subMonths } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function CalendarView({ workouts, onSelectDate }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  
  // Need to get the start of the week for the calendar grid (e.g. Sunday)
  const startDate = new Date(monthStart);
  startDate.setDate(startDate.getDate() - startDate.getDay());
  
  const endDate = new Date(monthEnd);
  endDate.setDate(endDate.getDate() + (6 - endDate.getDay()));

  const dateFormat = "yyyy-MM-dd";
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  // Calculate completion percentage for a given date
  const getCompletionPercentage = (date) => {
    const dStr = format(date, dateFormat);
    const workoutPhaseWorkouts = workouts.filter(w => w.Phase === 'Workout');
    if (workoutPhaseWorkouts.length === 0) return 0;
    
    const trackedCount = workoutPhaseWorkouts.filter(w => w[dStr] && w[dStr] !== 'None' && w[dStr] !== '').length;
    return Math.round((trackedCount / workoutPhaseWorkouts.length) * 100);
  };

  return (
    <div className="bg-card rounded-2xl border border-border/50 p-6 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold tracking-tight">{format(currentMonth, 'MMMM yyyy')}</h2>
        <div className="flex gap-2">
          <button onClick={prevMonth} className="p-2 hover:bg-accent/80 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
            <ChevronLeft size={20} />
          </button>
          <button onClick={() => setCurrentMonth(new Date())} className="px-4 py-2 bg-accent/50 hover:bg-accent rounded-lg text-sm font-semibold cursor-pointer transition-colors shadow-sm">
            Today
          </button>
          <button onClick={nextMonth} className="p-2 hover:bg-accent/80 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="py-2 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {day}
          </div>
        ))}
        
        {days.map((day, i) => {
          const isCurrentMonth = isSameMonth(day, monthStart);
          const isDayToday = isToday(day);
          const completion = getCompletionPercentage(day);
          
          return (
            <div 
              key={i} 
              onClick={() => onSelectDate(day)}
              className={`min-h-[110px] bg-accent/20 p-3 flex flex-col rounded-xl transition-all cursor-pointer hover:bg-accent/60 border border-transparent hover:border-border/50 hover:shadow-sm ${!isCurrentMonth ? 'opacity-30' : ''}`}
            >
              <div className="flex justify-between items-start">
                <span className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-semibold ${isDayToday ? 'bg-foreground text-background shadow-sm' : 'text-foreground'}`}>
                  {format(day, 'd')}
                </span>
                {completion === 100 && (
                  <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">✓</span>
                )}
              </div>
              
              <div className="mt-auto pt-2">
                {completion > 0 && (
                  <div className="w-full bg-accent rounded-full h-1.5 mb-1.5 overflow-hidden">
                    <div 
                      className={`h-full ${completion === 100 ? 'bg-green-500' : 'bg-primary'}`} 
                      style={{ width: `${completion}%` }}
                    />
                  </div>
                )}
                {completion > 0 ? (
                  <div className="text-[10px] text-muted-foreground font-semibold text-right">{completion}%</div>
                ) : (
                  <div className="h-4"></div> /* Placeholder to keep alignment */
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
