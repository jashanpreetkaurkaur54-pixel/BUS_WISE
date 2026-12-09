package com.buswise;

import java.util.HashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class JsonRequest {
    private JsonRequest() {}

    public static Map<String, Object> parse(String json) {
        Map<String, Object> values = new HashMap<>();
        Pattern pattern = Pattern.compile(
            "\"((?:\\\\.|[^\"\\\\])*)\"\\s*:\\s*(\"(?:\\\\.|[^\"\\\\])*\"|-?[0-9]+(?:\\.[0-9]+)?|true|false|null)"
        );
        Matcher matcher = pattern.matcher(json == null ? "" : json);
        while (matcher.find()) {
            String key = JsonDatabase.unescape(matcher.group(1));
            String rawValue = matcher.group(2);
            if (rawValue.startsWith("\"")) {
                values.put(key, JsonDatabase.unescape(rawValue.substring(1, rawValue.length() - 1)));
            } else if ("null".equals(rawValue)) {
                values.put(key, null);
            } else if ("true".equals(rawValue) || "false".equals(rawValue)) {
                values.put(key, Boolean.parseBoolean(rawValue));
            } else {
                values.put(key, Double.parseDouble(rawValue));
            }
        }
        return values;
    }
}
