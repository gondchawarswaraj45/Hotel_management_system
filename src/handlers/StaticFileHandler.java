package handlers;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;

import java.io.IOException;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

public class StaticFileHandler implements HttpHandler {

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        String method = exchange.getRequestMethod();
        if (!method.equalsIgnoreCase("GET")) {
            sendResponse(exchange, 405, "Method Not Allowed");
            return;
        }

        String path = exchange.getRequestURI().getPath();
        
        // Serve index.html by default
        if (path.equals("/")) {
            path = "/index.html";
        }

        // Secure path resolution against traversal
        Path webDir = Paths.get("web").toAbsolutePath().normalize();
        Path filePath = webDir.resolve(path.substring(1)).normalize();

        if (!filePath.startsWith(webDir)) {
            sendResponse(exchange, 403, "Access Denied: Path Traversal Detected");
            return;
        }

        if (!Files.exists(filePath) || Files.isDirectory(filePath)) {
            // Serve 404
            sendResponse(exchange, 404, "404 Not Found");
            return;
        }

        String contentType = getContentType(filePath.toString());
        byte[] fileBytes = Files.readAllBytes(filePath);

        exchange.getResponseHeaders().set("Content-Type", contentType);
        exchange.sendResponseHeaders(200, fileBytes.length);
        
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(fileBytes);
        }
    }

    private String getContentType(String filePath) {
        String fileLower = filePath.toLowerCase();
        if (fileLower.endsWith(".html") || fileLower.endsWith(".htm")) {
            return "text/html; charset=utf-8";
        } else if (fileLower.endsWith(".css")) {
            return "text/css";
        } else if (fileLower.endsWith(".js")) {
            return "application/javascript";
        } else if (fileLower.endsWith(".png")) {
            return "image/png";
        } else if (fileLower.endsWith(".jpg") || fileLower.endsWith(".jpeg")) {
            return "image/jpeg";
        } else if (fileLower.endsWith(".svg")) {
            return "image/svg+xml";
        } else if (fileLower.endsWith(".ico")) {
            return "image/x-icon";
        } else if (fileLower.endsWith(".json")) {
            return "application/json";
        }
        return "application/octet-stream";
    }

    private void sendResponse(HttpExchange exchange, int statusCode, String responseText) throws IOException {
        byte[] responseBytes = responseText.getBytes("UTF-8");
        exchange.getResponseHeaders().set("Content-Type", "text/plain; charset=utf-8");
        exchange.sendResponseHeaders(statusCode, responseBytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(responseBytes);
        }
    }
}
