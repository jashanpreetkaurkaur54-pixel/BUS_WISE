const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const {
  getBuses,
  replaceBuses,
  saveGpsLocation,
  saveReport,
  getBusLocation,
  getReports
} = require("./database");

const port = Number(process.env.PORT) || 3000;
const rootDirectory = __dirname;
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

const seedBuses = [
  { id: "PB-12-4821", number: "PB-12-4821", source: "Ropar", destination: "Chandigarh", departure: "08:15 AM", fare: 75, duration: "1 hr 20 min", crowd: "Low", crowdClass: "low", status: "On schedule" },
  { id: "PB-12-5734", number: "PB-12-5734", source: "Ropar", destination: "Chandigarh", departure: "09:40 AM", fare: 85, duration: "1 hr 15 min", crowd: "Medium", crowdClass: "medium", status: "Approaching Kurali" },
  { id: "PB-12-6190", number: "PB-12-6190", source: "Ropar", destination: "Chandigarh", departure: "11:05 AM", fare: 70, duration: "1 hr 30 min", crowd: "High", crowdClass: "high", status: "Departed Ropar" },
  { id: "PB-12-8043", number: "PB-12-8043", source: "Ropar", destination: "Chandigarh", departure: "12:35 PM", fare: 80, duration: "1 hr 25 min", crowd: "Low", crowdClass: "low", status: "On schedule" },
  { id: "PB-12-9106", number: "PB-12-9106", source: "Ropar", destination: "Chandigarh", departure: "02:10 PM", fare: 90, duration: "1 hr 15 min", crowd: "Medium", crowdClass: "medium", status: "On schedule" },
  { id: "PB-12-2368", number: "PB-12-2368", source: "Ropar", destination: "Chandigarh", departure: "04:45 PM", fare: 75, duration: "1 hr 30 min", crowd: "Low", crowdClass: "low", status: "On schedule" },
  { id: "PB-12-7402", number: "PB-12-7402", source: "Chandigarh", destination: "Ropar", departure: "01:20 PM", fare: 80, duration: "1 hr 25 min", crowd: "Low", crowdClass: "low", status: "On schedule" },
  { id: "PB-12-8264", number: "PB-12-8264", source: "Chandigarh", destination: "Ropar", departure: "04:30 PM", fare: 85, duration: "1 hr 20 min", crowd: "Medium", crowdClass: "medium", status: "On schedule" },
  { id: "PB-16-3085", number: "PB-16-3085", source: "Ropar", destination: "Anandpur Sahib", departure: "10:30 AM", fare: 55, duration: "55 min", crowd: "Low", crowdClass: "low", status: "On schedule" },
  { id: "PB-16-5073", number: "PB-16-5073", source: "Ropar", destination: "Anandpur Sahib", departure: "01:45 PM", fare: 60, duration: "1 hr", crowd: "Medium", crowdClass: "medium", status: "On schedule" },
  { id: "PB-16-4216", number: "PB-16-4216", source: "Anandpur Sahib", destination: "Ropar", departure: "12:10 PM", fare: 60, duration: "1 hr", crowd: "Medium", crowdClass: "medium", status: "Approaching Ropar" },
  { id: "PB-16-6024", number: "PB-16-6024", source: "Anandpur Sahib", destination: "Ropar", departure: "03:30 PM", fare: 55, duration: "55 min", crowd: "Low", crowdClass: "low", status: "On schedule" }
];

if (getBuses().length === 0) replaceBuses(seedBuses);

function sendJson(response, statusCode, value) {
  response.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(value));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 100000) reject(new Error("Request body is too large"));
    });
    request.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
  });
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);

  if (request.method === "GET" && url.pathname === "/api/buses") {
    sendJson(response, 200, { buses: getBuses() });
    return;
  }

  if (request.method === "GET" && url.pathname.startsWith("/api/buses/")) {
    const busId = decodeURIComponent(url.pathname.split("/").pop());
    const bus = getBuses().find((item) => item.id === busId);
    if (!bus) {
      sendJson(response, 404, { error: "Bus not found" });
      return;
    }
    sendJson(response, 200, { bus, liveLocation: getBusLocation(busId) });
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/gps") {
    try {
      const data = await readJson(request);
      if (!Number.isFinite(data.latitude) || !Number.isFinite(data.longitude)) {
        sendJson(response, 400, { error: "A valid latitude and longitude are required" });
        return;
      }
      const location = saveGpsLocation({
        busId: data.busId || null,
        latitude: data.latitude,
        longitude: data.longitude,
        accuracy: Number.isFinite(data.accuracy) ? data.accuracy : null,
        timestamp: new Date().toISOString()
      });
      sendJson(response, 201, { location });
    } catch (error) {
      sendJson(response, 400, { error: error.message });
    }
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/reports") {
    try {
      const data = await readJson(request);
      if (!data.busId || !data.reason) {
        sendJson(response, 400, { error: "Bus and reason are required" });
        return;
      }
      const report = saveReport({
        id: `report-${Date.now()}`,
        busId: data.busId,
        reason: data.reason,
        details: String(data.details || "").slice(0, 240),
        timestamp: new Date().toISOString()
      });
      sendJson(response, 201, { report });
    } catch (error) {
      sendJson(response, 400, { error: error.message });
    }
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/reports") {
    sendJson(response, 200, { reports: getReports() });
    return;
  }

  const relativePath = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
  const filePath = path.resolve(rootDirectory, relativePath);
  if (!filePath.startsWith(rootDirectory)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(error.code === "ENOENT" ? 404 : 500);
      response.end(error.code === "ENOENT" ? "Not found" : "Server error");
      return;
    }
    response.writeHead(200, { "Content-Type": contentTypes[path.extname(filePath)] || "application/octet-stream" });
    response.end(content);
  });
});

server.listen(port, () => {
  console.log(`BUS-WISE is running at http://localhost:${port}`);
});
