package com.buswise;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

public class JsonDatabase {
    private final Path file;

    public JsonDatabase(Path file) {
        this.file = file;
    }

    public synchronized void saveGpsLocation(GpsLocation location) throws IOException {
        List<String> entries = readArray("gpsLocations");
        entries.add(gpsJson(location));
        writeDatabase(entries, readArray("reports"));
    }

    public synchronized DelayReport saveReport(String busId, String reason, String details) throws IOException {
        String reportId = "report-" + Instant.now().toEpochMilli();
        String timestamp = Instant.now().toString();
        DelayReport report = new DelayReport(reportId, busId, reason, details, timestamp);
        List<String> entries = readArray("reports");
        entries.add(reportJson(report));
        writeDatabase(readArray("gpsLocations"), entries);
        return report;
    }

    public synchronized GpsLocation latestGpsLocation(String busId) throws IOException {
        GpsLocation latest = null;
        for (String entry : readArray("gpsLocations")) {
            GpsLocation location = parseGps(entry);
            if (location != null && busId.equals(location.busId())
                && (latest == null || location.timestamp().compareTo(latest.timestamp()) > 0)) {
                latest = location;
            }
        }
        return latest;
    }

    private List<String> readArray(String property) throws IOException {
        if (!Files.exists(file)) return new ArrayList<>();
        String json = Files.readString(file, StandardCharsets.UTF_8);
        int propertyIndex = json.indexOf("\"" + property + "\"");
        if (propertyIndex < 0) return new ArrayList<>();
        int start = json.indexOf('[', propertyIndex);
        int end = findArrayEnd(json, start);
        if (start < 0 || end < 0) return new ArrayList<>();
        return splitObjects(json.substring(start + 1, end));
    }

    private int findArrayEnd(String json, int start) {
        if (start < 0) return -1;
        int depth = 0;
        boolean quoted = false;
        boolean escaped = false;
        for (int i = start; i < json.length(); i++) {
            char character = json.charAt(i);
            if (escaped) {
                escaped = false;
            } else if (character == '\\' && quoted) {
                escaped = true;
            } else if (character == '"') {
                quoted = !quoted;
            } else if (!quoted) {
                if (character == '[') depth++;
                if (character == ']') {
                    depth--;
                    if (depth == 0) return i;
                }
            }
        }
        return -1;
    }

    private List<String> splitObjects(String content) {
        List<String> objects = new ArrayList<>();
        int start = -1;
        int depth = 0;
        boolean quoted = false;
        boolean escaped = false;
        for (int i = 0; i < content.length(); i++) {
            char character = content.charAt(i);
            if (escaped) {
                escaped = false;
            } else if (character == '\\' && quoted) {
                escaped = true;
            } else if (character == '"') {
                quoted = !quoted;
            } else if (!quoted) {
                if (character == '{') {
                    if (depth == 0) start = i;
                    depth++;
                } else if (character == '}') {
                    depth--;
                    if (depth == 0 && start >= 0) {
                        objects.add(content.substring(start, i + 1));
                        start = -1;
                    }
                }
            }
        }
        return objects;
    }

    private void writeDatabase(List<String> gpsEntries, List<String> reportEntries) throws IOException {
        Files.createDirectories(file.getParent());
        StringBuilder json = new StringBuilder("{\n");
        json.append("  \"gpsLocations\": [");
        appendEntries(json, gpsEntries);
        json.append("\n  ],\n");
        json.append("  \"reports\": [");
        appendEntries(json, reportEntries);
        json.append("\n  ]\n}");
        Files.writeString(file, json.toString(), StandardCharsets.UTF_8);
    }

    private void appendEntries(StringBuilder json, List<String> entries) {
        for (int i = 0; i < entries.size(); i++) {
            json.append(i == 0 ? "\n    " : ",\n    ").append(entries.get(i).replace("\n", "\n    "));
        }
        if (!entries.isEmpty()) json.append("\n  ");
    }

    private GpsLocation parseGps(String json) {
        try {
            return new GpsLocation(
                stringField(json, "busId"),
                doubleField(json, "latitude"),
                doubleField(json, "longitude"),
                doubleObjectField(json, "accuracy"),
                stringField(json, "timestamp")
            );
        } catch (RuntimeException exception) {
            return null;
        }
    }

    public static String escape(String value) {
        if (value == null) return "";
        return value.replace("\\", "\\\\")
            .replace("\"", "\\\"")
            .replace("\b", "\\b")
            .replace("\f", "\\f")
            .replace("\n", "\\n")
            .replace("\r", "\\r")
            .replace("\t", "\\t");
    }

    public static String unescape(String value) {
        if (value == null) return "";
        return value.replace("\\\"", "\"")
            .replace("\\\\", "\\")
            .replace("\\n", "\n")
            .replace("\\r", "\r")
            .replace("\\t", "\t");
    }

    private String gpsJson(GpsLocation location) {
        return "{ \"busId\": " + jsonString(location.busId())
            + ", \"latitude\": " + location.latitude()
            + ", \"longitude\": " + location.longitude()
            + ", \"accuracy\": " + (location.accuracy() == null ? "null" : location.accuracy())
            + ", \"timestamp\": " + jsonString(location.timestamp()) + " }";
    }

    private String reportJson(DelayReport report) {
        return "{ \"id\": " + jsonString(report.id())
            + ", \"busId\": " + jsonString(report.busId())
            + ", \"reason\": " + jsonString(report.reason())
            + ", \"details\": " + jsonString(report.details())
            + ", \"timestamp\": " + jsonString(report.timestamp()) + " }";
    }

    private static String jsonString(String value) {
        return "\"" + escape(value) + "\"";
    }

    static String stringField(String json, String field) {
        java.util.regex.Matcher matcher = java.util.regex.Pattern
            .compile("\"" + java.util.regex.Pattern.quote(field) + "\"\\s*:\\s*\"((?:\\\\.|[^\"\\\\])*)\"")
            .matcher(json);
        return matcher.find() ? unescape(matcher.group(1)) : null;
    }

    static double doubleField(String json, String field) {
        java.util.regex.Matcher matcher = java.util.regex.Pattern
            .compile("\"" + java.util.regex.Pattern.quote(field) + "\"\\s*:\\s*(-?[0-9]+(?:\\.[0-9]+)?(?:[eE][+-]?[0-9]+)?)")
            .matcher(json);
        if (!matcher.find()) throw new IllegalArgumentException("Missing " + field);
        return Double.parseDouble(matcher.group(1));
    }

    static Double doubleObjectField(String json, String field) {
        java.util.regex.Matcher matcher = java.util.regex.Pattern
            .compile("\"" + java.util.regex.Pattern.quote(field) + "\"\\s*:\\s*(null|-?[0-9]+(?:\\.[0-9]+)?(?:[eE][+-]?[0-9]+)?)")
            .matcher(json);
        if (!matcher.find() || "null".equals(matcher.group(1))) return null;
        return Double.parseDouble(matcher.group(1));
    }
}
