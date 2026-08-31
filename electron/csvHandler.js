import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';
import { v4 as uuidv4 } from 'uuid';
import { app } from 'electron';

const getCsvFilePath = () => path.join(app.getPath('userData'), 'workouts.csv');

const BASE_COLUMNS = ['ID', 'Phase', 'Exercise Name', 'Description / Tips', 'Timestamp', 'Target Reps', 'Video File'];

// Helper to get current CSV data
const readCSV = () => {
  const filePath = getCsvFilePath();
  if (!fs.existsSync(filePath)) {
    return { data: [], meta: { fields: BASE_COLUMNS } };
  }
  const fileContent = fs.readFileSync(filePath, 'utf8');
  return Papa.parse(fileContent, { header: true, skipEmptyLines: true });
};

// Helper to write CSV data
const writeCSV = (data, fields) => {
  const filePath = getCsvFilePath();
  const csvContent = Papa.unparse({ fields, data });
  fs.writeFileSync(filePath, csvContent, 'utf8');
};

export const csvHandler = {
  getWorkouts: () => {
    const parsed = readCSV();
    return parsed.data;
  },

  addExercise: (exercise) => {
    const parsed = readCSV();
    const newExercise = {
      ID: uuidv4(),
      Phase: exercise.Phase || 'Workout',
      'Exercise Name': exercise['Exercise Name'] || 'New Exercise',
      'Description / Tips': exercise['Description / Tips'] || '',
      Timestamp: exercise.Timestamp || '',
      'Target Reps': exercise['Target Reps'] || '',
      'Video File': exercise['Video File'] || '',
    };
    
    // Fill dynamic columns with empty string for the new exercise
    const allFields = parsed.meta.fields || BASE_COLUMNS;
    allFields.forEach(field => {
      if (!BASE_COLUMNS.includes(field)) {
        newExercise[field] = '';
      }
    });

    parsed.data.push(newExercise);
    writeCSV(parsed.data, allFields);
    return newExercise;
  },

  updateExercise: (id, updatedExercise) => {
    const parsed = readCSV();
    let updated = null;
    parsed.data = parsed.data.map(ex => {
      if (ex.ID === id) {
        updated = { ...ex, ...updatedExercise, ID: id }; // Ensure ID remains unchanged
        return updated;
      }
      return ex;
    });
    if (updated) {
      writeCSV(parsed.data, parsed.meta.fields);
    }
    return updated;
  },

  deleteExercise: (id) => {
    const parsed = readCSV();
    parsed.data = parsed.data.filter(ex => ex.ID !== id);
    writeCSV(parsed.data, parsed.meta.fields);
    return true;
  },

  reorderExercises: (orderedIds) => {
    const parsed = readCSV();
    const newData = [];
    const idMap = new Map();
    parsed.data.forEach(ex => idMap.set(ex.ID, ex));

    orderedIds.forEach(id => {
      if (idMap.has(id)) {
        newData.push(idMap.get(id));
      }
    });

    // In case there are some left over that weren't in orderedIds
    parsed.data.forEach(ex => {
      if (!orderedIds.includes(ex.ID)) {
        newData.push(ex);
      }
    });

    writeCSV(newData, parsed.meta.fields);
    return newData;
  },

  recordStatus: (id, dateString, status) => {
    const parsed = readCSV();
    let fields = parsed.meta.fields || BASE_COLUMNS;
    
    if (!fields.includes(dateString)) {
      fields.push(dateString);
      // Initialize new column for existing rows
      parsed.data = parsed.data.map(ex => ({ ...ex, [dateString]: '' }));
    }

    parsed.data = parsed.data.map(ex => {
      if (ex.ID === id) {
        return { ...ex, [dateString]: status };
      }
      return ex;
    });

    writeCSV(parsed.data, fields);
    return parsed.data;
  }
};
