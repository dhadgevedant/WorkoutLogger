import { useState, useEffect } from 'react';
import { 
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Pencil, Trash2 } from 'lucide-react';
import { AddExerciseModal } from './Modals';

export default function RoutineMatrix({ workouts, reloadWorkouts }) {
  const [items, setItems] = useState([]);
  const [editingExercise, setEditingExercise] = useState(null);

  useEffect(() => {
    setItems(workouts);
  }, [workouts]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    
    if (active.id !== over.id) {
      const oldIndex = items.findIndex((item) => item.ID === active.id);
      const newIndex = items.findIndex((item) => item.ID === over.id);
      
      const newItems = arrayMove(items, oldIndex, newIndex);
      setItems(newItems);
      
      if (window.electronAPI) {
        await window.electronAPI.reorderExercises(newItems.map(item => item.ID));
        reloadWorkouts();
      }
    }
  };

  const handleEdit = (exercise) => {
    setEditingExercise(exercise);
  };

  const handleSaveEdit = async (updatedData) => {
    if (window.electronAPI) {
      await window.electronAPI.updateExercise(updatedData.ID, updatedData);
      reloadWorkouts();
    }
    setEditingExercise(null);
  };

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this exercise?")) {
      if (window.electronAPI) {
        await window.electronAPI.deleteExercise(id);
        reloadWorkouts();
      }
    }
  };

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      <div className="p-4 border-b border-border bg-accent/50">
        <h2 className="font-semibold text-lg">Routine Sequence</h2>
        <p className="text-sm text-muted-foreground mt-1">Drag and drop to reorder your exercises.</p>
      </div>
      
      <div className="p-4">
        {items.length === 0 ? (
          <div className="text-center p-8 text-muted-foreground">
            No exercises added.
          </div>
        ) : (
          <DndContext 
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext 
              items={items.map(item => item.ID)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {items.map((exercise) => (
                  <SortableExerciseRow 
                    key={exercise.ID} 
                    exercise={exercise} 
                    onEdit={() => handleEdit(exercise)}
                    onDelete={() => handleDelete(exercise.ID)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {editingExercise && (
        <AddExerciseModal
          isOpen={!!editingExercise}
          initialData={editingExercise}
          onClose={() => setEditingExercise(null)}
          onSave={handleSaveEdit}
        />
      )}
    </div>
  );
}

function SortableExerciseRow({ exercise, onEdit, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: exercise.ID });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={`flex items-center gap-3 p-3 bg-background border border-border rounded-lg ${isDragging ? 'shadow-lg ring-2 ring-primary/20 opacity-90' : 'hover:border-primary/30'}`}
    >
      <button 
        className="p-1 text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing touch-none"
        {...attributes} 
        {...listeners}
      >
        <GripVertical size={18} />
      </button>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium uppercase tracking-wider ${
            exercise.Phase === 'Warm-up' ? 'bg-orange-100 text-orange-700' :
            exercise.Phase === 'Cool-down' ? 'bg-blue-100 text-blue-700' :
            'bg-primary/10 text-primary'
          }`}>
            {exercise.Phase}
          </span>
          <h4 className="font-semibold text-sm truncate">{exercise['Exercise Name']}</h4>
        </div>
      </div>
      
      <div className="flex items-center gap-4 text-xs text-muted-foreground font-medium w-48 shrink-0 hidden md:flex">
        {exercise.Timestamp && <span className="truncate">⏱ {exercise.Timestamp}</span>}
        {exercise['Target Reps'] && <span className="truncate">🎯 {exercise['Target Reps']}</span>}
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button 
          onClick={onEdit}
          className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-md cursor-pointer transition-colors"
        >
          <Pencil size={16} />
        </button>
        <button 
          onClick={onDelete}
          className="p-1.5 text-muted-foreground hover:text-red-600 hover:bg-red-50 rounded-md cursor-pointer transition-colors"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
