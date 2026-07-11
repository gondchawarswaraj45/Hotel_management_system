package handlers;

import com.sun.net.httpserver.HttpExchange;
import utils.JsonUtils;

import java.io.IOException;
import java.util.Map;

public class AuthHandler extends ApiHandler {

    private final services.UserService userService;

    public AuthHandler(services.UserService userService) {
        this.userService = userService;
    }

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        if (handlePreflight(exchange)) {
            return;
        }

        String path = exchange.getRequestURI().getPath();
        String method = exchange.getRequestMethod();

        try {
            if (path.equals("/api/auth/login") && method.equalsIgnoreCase("POST")) {
                handleLogin(exchange);
            } else if (path.equals("/api/auth/register") && method.equalsIgnoreCase("POST")) {
                handleRegister(exchange);
            } else {
                sendError(exchange, 404, "Not Found");
            }
        } catch (Exception e) {
            e.printStackTrace();
            sendError(exchange, 500, "Internal Server Error: " + e.getMessage());
        }
    }

    private void handleLogin(HttpExchange exchange) throws IOException {
        String body = readBody(exchange);
        Map<String, String> map = JsonUtils.parseObject(body);
        String username = map.get("username");
        String password = map.get("password");

        if (username == null || password == null) {
            sendError(exchange, 400, "Username and password required.");
            return;
        }

        // Backwards compatibility mappings for testing usernames without domain
        if (username.equalsIgnoreCase("admin")) {
            username = "admin@aurelia.com";
        } else if (username.equalsIgnoreCase("reception")) {
            username = "reception@aurelia.com";
        }

        models.User user = userService.authenticate(username, password);
        if (user != null) {
            String token = "secret-token-" + user.getRole().name() + "-" + user.getEmail();
            String responseJson = "{" +
                    "\"token\":\"" + token + "\"" +
                    ",\"role\":\"" + user.getRole().name() + "\"" +
                    ",\"email\":\"" + user.getEmail() + "\"" +
                    ",\"name\":\"" + user.getName() + "\"" +
                    ",\"phone\":\"" + user.getPhone() + "\"" +
                    "}";
            sendJson(exchange, 200, responseJson);
        } else {
            sendError(exchange, 401, "Invalid username or password.");
        }
    }

    private void handleRegister(HttpExchange exchange) throws IOException {
        String body = readBody(exchange);
        Map<String, String> map = JsonUtils.parseObject(body);
        String email = map.get("email");
        String password = map.get("password");
        String name = map.get("name");
        String phone = map.get("phone");

        if (email == null || password == null || name == null || phone == null) {
            sendError(exchange, 400, "All fields (email, password, name, phone) are required.");
            return;
        }

        try {
            models.User user = userService.registerUser(email, password, name, phone, models.UserRole.CUSTOMER);
            sendJson(exchange, 201, "{\"message\":\"Registration successful\",\"user\":" + user.toJson() + "}");
        } catch (IllegalArgumentException e) {
            sendError(exchange, 400, e.getMessage());
        } catch (Exception e) {
            sendError(exchange, 500, "Registration failed: " + e.getMessage());
        }
    }
}
