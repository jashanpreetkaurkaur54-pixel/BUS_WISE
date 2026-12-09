const fs = require("node:fs");
const path = require("node:path");

const dataDirectory = path.join(__dirname, "data");
const databaseFile = path.join(dataDirectory, "database.json");

function readDatabase() {
  fs.mkdirSync(dataDirectory, { recursive: true });
  if (!fs.existsSync(databaseFile)) {
    fs.writeFileSync(databaseFile, JSON.stringify({
      buses: [],
      reports: [],
      gpsLocations: []
    }, null, 2));
  }
  return JSON.parse(fs.readFileSync(databaseFile, "utf8"));
}

function writeDatabase(database) {
  fs.mkdirSync(dataDirectory, { recursive: true });
  fs.writeFileSync(databaseFile, JSON.stringify(database, null, 2));
}

function saveGpsLocation(location) {
  const database = readDatabase();
  database.gpsLocations.push(location);
  writeDatabase(database);
  return location;
}

function saveReport(report) {
  const database = readDatabase();
  database.reports.push(report);
  writeDatabase(database);
  return report;
}

function getBuses() {
  return readDatabase().buses;
}

function replaceBuses(buses) {
  const database = readDatabase();
  database.buses = buses;
  writeDatabase(database);
  return buses;
}

function getBusLocation(busId) {
  const database = readDatabase();
  return database.gpsLocations
    .filter((location) => location.busId === busId)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0] || null;
}

function getReports() {
  return readDatabase().reports;
}

module.exports = {
  getBuses,
  replaceBuses,
  saveGpsLocation,
  saveReport,
  getBusLocation,
  getReports
};
