package utils;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class JsonUtils {

    public static Map<String, String> parseObject(String json) {
        Map<String, String> map = new HashMap<>();
        if (json == null) return map;
        json = json.trim();
        if (json.startsWith("{")) json = json.substring(1);
        if (json.endsWith("}")) json = json.substring(0, json.length() - 1);

        boolean inQuotes = false;
        StringBuilder currentKey = new StringBuilder();
        StringBuilder currentValue = new StringBuilder();
        boolean parsingKey = true;
        boolean escapeNext = false;

        for (int i = 0; i < json.length(); i++) {
            char c = json.charAt(i);

            if (escapeNext) {
                if (parsingKey) {
                    currentKey.append(c);
                } else {
                    currentValue.append(c);
                }
                escapeNext = false;
                continue;
            }

            if (c == '\\') {
                escapeNext = true;
                continue;
            }

            if (c == '\"') {
                inQuotes = !inQuotes;
                continue;
            }

            if (inQuotes) {
                if (parsingKey) {
                    currentKey.append(c);
                } else {
                    currentValue.append(c);
                }
            } else {
                if (c == ':') {
                    parsingKey = false;
                } else if (c == ',') {
                    if (currentKey.length() > 0) {
                        map.put(currentKey.toString().trim(), currentValue.toString().trim());
                        currentKey.setLength(0);
                        currentValue.setLength(0);
                        parsingKey = true;
                    }
                } else if (!Character.isWhitespace(c)) {
                    if (parsingKey) {
                        currentKey.append(c);
                    } else {
                        currentValue.append(c);
                    }
                }
            }
        }
        if (currentKey.length() > 0) {
            map.put(currentKey.toString().trim(), currentValue.toString().trim());
        }
        return map;
    }

    public static List<Map<String, String>> parseArray(String json) {
        List<Map<String, String>> list = new ArrayList<>();
        if (json == null) return list;
        json = json.trim();
        if (json.startsWith("[")) json = json.substring(1);
        if (json.endsWith("]")) json = json.substring(0, json.length() - 1);
        json = json.trim();

        int braceCount = 0;
        boolean inQuotes = false;
        boolean escapeNext = false;
        StringBuilder sb = new StringBuilder();

        for (int i = 0; i < json.length(); i++) {
            char c = json.charAt(i);

            if (escapeNext) {
                sb.append(c);
                escapeNext = false;
                continue;
            }

            if (c == '\\') {
                sb.append(c);
                escapeNext = true;
                continue;
            }

            if (c == '\"') {
                inQuotes = !inQuotes;
            }

            if (!inQuotes) {
                if (c == '{') {
                    braceCount++;
                } else if (c == '}') {
                    braceCount--;
                    if (braceCount == 0) {
                        sb.append(c);
                        list.add(parseObject(sb.toString()));
                        sb.setLength(0);
                        continue;
                    }
                }
            }

            if (braceCount > 0) {
                sb.append(c);
            }
        }
        return list;
    }

    public static List<String> parseStringArray(String jsonArray) {
        List<String> list = new ArrayList<>();
        if (jsonArray == null) return list;
        jsonArray = jsonArray.trim();
        if (jsonArray.startsWith("[")) jsonArray = jsonArray.substring(1);
        if (jsonArray.endsWith("]")) jsonArray = jsonArray.substring(0, jsonArray.length() - 1);
        
        boolean inQuotes = false;
        boolean escapeNext = false;
        StringBuilder sb = new StringBuilder();

        for (int i = 0; i < jsonArray.length(); i++) {
            char c = jsonArray.charAt(i);

            if (escapeNext) {
                sb.append(c);
                escapeNext = false;
                continue;
            }

            if (c == '\\') {
                escapeNext = true;
                continue;
            }

            if (c == '\"') {
                inQuotes = !inQuotes;
                if (!inQuotes) {
                    list.add(sb.toString().trim());
                    sb.setLength(0);
                }
                continue;
            }

            if (inQuotes) {
                sb.append(c);
            }
        }
        return list;
    }

    public static String escapeJson(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\b", "\\b")
                .replace("\f", "\\f")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
    }
}
