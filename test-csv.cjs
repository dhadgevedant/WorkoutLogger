const { app } = require('electron');
const path = require('path');
const fs = require('fs');
const Papa = require('papaparse');

app.setName('workoutlogger');

app.whenReady().then(() => {
  const getCsvFilePath = () => path.join(app.getPath('userData'), 'workouts.csv');
  const filePath = getCsvFilePath();
  console.log("File path:", filePath);
  
  if (!fs.existsSync(filePath)) {
    console.log("File does NOT exist!");
  } else {
    console.log("File exists.");
    const fileContent = fs.readFileSync(filePath, 'utf8');
    const parsed = Papa.parse(fileContent, { header: true, skipEmptyLines: true });
    console.log("Parsed rows:", parsed.data.length);
  }
  app.quit();
});
