package com.buswise;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.Map;

public class BusWiseServer {
    private final HttpServer server;
    private final BusRepository buses = new BusRepository();
    private final JsonDatabase database;
    private final Path webRoot;

    public BusWiseServer(int port, Path webRoot, Path databaseFile) throws IOException {
        this.webRoot = webRoot.toAbsolutePath();
        this.database = new JsonDatabase(databaseFile);
        this.server = HttpServer.create(new InetSocketAddress(port), 0);
        server.createContext("/api/buses", this::handleBuses);
        server.createContext("/api/gps", this::handleGps);
        server.createContext("/api/reports", this::handleReports);
        server.createContext("/", this::handleStatic);
    }

    public void start() {
        server.start();
    }

    private void handleBuses(HttpExchange exchange) throws IOException {
        if (!"GET".equals(exchange.getRequestMethod())) {
            send(exchange, 405, "{\"error\":\"Method not allowed\"}");
            return;
        }
        String path = exchange.getRequestURI().getPath();
        if ("/api/buses".equals(path)) {
            send(exchange, 200, buses.toJson());
        } else {
            String id = java.net.URLDecoder.decode(path.substring(path.lastIndexOf('/') + 1), StandardCharsets.UTF_8);
            Bus bus = buses.findById(id);
            if (bus == null) {
                send(exchange, 404, "{\"error\":\"Bus not found\"}");
                return;
            }
            GpsLocation location = database.latestGpsLocation(id);
            String locationJson = location == null ? "null"
                : "{"
                    + "\"busId\":\"" + JsonDatabase.escape(location.busId()) + "\","
                    + "\"latitude\":" + location.latitude() + ","
                    + "\"longitude\":" + location.longitude() + ","
                    + "\"accuracy\":" + (location.accuracy() == null ? "null" : location.accuracy()) + ","
                    + "\"timestamp\":\"" + JsonDatabase.escape(location.timestamp()) + "\""
                    + "}";
            send(exchange, 200, "{\"bus\":" + busJson(bus) + ",\"liveLocation\":" + locationJson + "}");
        }
    }

    private void handleGps(HttpExchange exchange) throws IOException {
        if (!"POST".equals(exchange.getRequestMethod())) {
            send(exchange, 405, "{\"error\":\"Method not allowed\"}");
            return;
        }
        Map<String, Object> values = JsonRequest.parse(readBody(exchange));
        Object latitudeValue = values.get("latitude");
        Object longitudeValue = values.get("longitude");
        if (!(latitudeValue instanceof Double) || !(longitudeValue instanceof Double)) {
            send(exchange, 400, "{\"error\":\"A valid latitude and longitude are required\"}");
            return;
        }
        Object accuracyValue = values.get("accuracy");
        Double accuracy = accuracyValue instanceof Double ? (Double) accuracyValue : null;
        String busId = values.get("busId") instanceof String ? (String) values.get("busId") : null;
        GpsLocation location = new GpsLocation(
            busId,
            (Double) latitudeValue,
            (Double) longitudeValue,
            accuracy,
            Instant.now().toString()
        );
        database.saveGpsLocation(location);
        send(exchange, 201, "{\"location\":{"
            + "\"busId\":\"" + JsonDatabase.escape(busId == null ? "" : busId) + "\","
            + "\"latitude\":" + location.latitude() + ","
            + "\"longitude\":" + location.longitude() + ","
            + "\"accuracy\":" + (accuracy == null ? "null" : accuracy) + ","
            + "\"timestamp\":\"" + JsonDatabase.escape(location.timestamp()) + "\""
            + "}}");
    }

    private void handleReports(HttpExchange exchange) throws IOException {
        if ("POST".equals(exchange.getRequestMethod())) {
            Map<String, Object> values = JsonRequest.parse(readBody(exchange));
            String busId = values.get("busId") instanceof String ? (String) values.get("busId") : null;
            String reason = values.get("reason") instanceof String ? (String) values.get("reason") : null;
            String details = values.get("details") instanceof String ? (String) values.get("details") : "";
            if (busId == null || busId.isBlank() || reason == null || reason.isBlank()) {
                send(exchange, 400, "{\"error\":\"Bus and reason are required\"}");
                return;
            }
            DelayReport report = database.saveReport(busId, reason, details.substring(0, Math.min(details.length(), 240)));
            send(exchange, 201, "{\"report\":{"
                + "\"id\":\"" + JsonDatabase.escape(report.id()) + "\","
                + "\"busId\":\"" + JsonDatabase.escape(report.busId()) + "\","
                + "\"reason\":\"" + JsonDatabase.escape(report.reason()) + "\","
                + "\"details\":\"" + JsonDatabase.escape(report.details()) + "\","
                + "\"timestamp\":\"" + JsonDatabase.escape(report.timestamp()) + "\""
                + "}}");
        } else if ("GET".equals(exchange.getRequestMethod())) {
            send(exchange, 200, "{\"reports\":[]}");
        } else {
            send(exchange, 405, "{\"error\":\"Method not allowed\"}");
        }
    }

    private void handleStatic(HttpExchange exchange) throws IOException {
        if (!"GET".equals(exchange.getRequestMethod())) {
            send(exchange, 405, "{\"error\":\"Method not allowed\"}");
            return;
        }
        String uriPath = exchange.getRequestURI().getPath();
        String relativePath = "/".equals(uriPath) ? "index.html" : uriPath.substring(1);
        Path file = webRoot.resolve(relativePath).normalize();
        if (!file.startsWith(webRoot) || !Files.exists(file) || Files.isDirectory(file)) {
            send(exchange, 404, "Not found");
            return;
        }
        String contentType = getContentType(file);
        byte[] content = Files.readAllBytes(file);
        exchange.getResponseHeaders().set("Content-Type", contentType);
        exchange.sendResponseHeaders(200, content.length);
        try (OutputStream output = exchange.getResponseBody()) {
            output.write(content);
        }
    }

    private String readBody(HttpExchange exchange) throws IOException {
        return new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
    }

    private String busJson(Bus bus) {
        return "{"
            + "\"id\":\"" + JsonDatabase.escape(bus.id()) + "\","
            + "\"number\":\"" + JsonDatabase.escape(bus.number()) + "\","
            + "\"source\":\"" + JsonDatabase.escape(bus.source()) + "\","
            + "\"destination\":\"" + JsonDatabase.escape(bus.destination()) + "\","
            + "\"departure\":\"" + JsonDatabase.escape(bus.departure()) + "\","
            + "\"fare\":" + bus.fare() + ","
            + "\"duration\":\"" + JsonDatabase.escape(bus.duration()) + "\","
            + "\"crowd\":\"" + JsonDatabase.escape(bus.crowd()) + "\","
            + "\"crowdClass\":\"" + JsonDatabase.escape(bus.crowdClass()) + "\","
            + "\"status\":\"" + JsonDatabase.escape(bus.status()) + "\""
            + "}";
    }

    private void send(HttpExchange exchange, int status, String body) throws IOException {
        byte[] content = body.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        exchange.sendResponseHeaders(status, content.length);
        try (OutputStream output = exchange.getResponseBody()) {
            output.write(content);
        }
    }

    private String getContentType(Path file) {
        String name = file.getFileName().toString().toLowerCase();
        if (name.endsWith(".html")) return "text/html; charset=utf-8";
        if (name.endsWith(".css")) return "text/css; charset=utf-8";
        if (name.endsWith(".js")) return "text/javascript; charset=utf-8";
        if (name.endsWith(".json")) return "application/json; charset=utf-8";
        return "application/octet-stream";
    }

    public static void main(String[] args) throws IOException {
        Path projectRoot = Path.of(args.length > 0 ? args[0] : ".").toAbsolutePath().normalize();
        int port = args.length > 1 ? Integer.parseInt(args[1]) : 8080;
        BusWiseServer application = new BusWiseServer(
            port,
            projectRoot,
            projectRoot.resolve("data/java_database.json")
        );
        application.start();
        System.out.println("BUS-WISE Java application running at http://localhost:" + port);
    }
}
