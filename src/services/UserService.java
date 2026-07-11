package services;

import models.User;
import models.UserRole;
import utils.JsonUtils;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class UserService {
    private final Path filePath = Paths.get("data", "users.json");
    private final List<User> users = new ArrayList<>();

    public UserService() {
        try {
            initDataDir();
            loadUsers();
        } catch (Exception e) {
            e.printStackTrace();
            populateDefaults();
        }
    }

    private void initDataDir() throws IOException {
        Path dataDir = Paths.get("data");
        if (!Files.exists(dataDir)) {
            Files.createDirectories(dataDir);
        }
    }

    private synchronized void loadUsers() {
        users.clear();
        if (!Files.exists(filePath)) {
            populateDefaults();
            saveUsers();
            return;
        }

        try {
            String content = new String(Files.readAllBytes(filePath), "UTF-8");
            List<Map<String, String>> parsed = JsonUtils.parseArray(content);
            for (Map<String, String> map : parsed) {
                String id = map.get("id");
                String email = map.get("email");
                String password = map.get("password");
                String name = map.get("name");
                String phone = map.get("phone");
                UserRole role = UserRole.valueOf(map.get("role"));

                User user = new User(id, email, password, name, phone, role);
                users.add(user);
            }
        } catch (Exception e) {
            System.err.println("Error loading users, resetting to defaults: " + e.getMessage());
            populateDefaults();
            saveUsers();
        }
    }

    public synchronized void saveUsers() {
        try {
            StringBuilder sb = new StringBuilder("[\n");
            for (int i = 0; i < users.size(); i++) {
                sb.append("  ").append(users.get(i).toDbJson());
                if (i < users.size() - 1) sb.append(",\n");
            }
            sb.append("\n]");
            Files.write(filePath, sb.toString().getBytes("UTF-8"));
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private void populateDefaults() {
        users.clear();
        users.add(new User("U1", "admin@aurelia.com", "admin123", "System Administrator", "0000000000", UserRole.ADMIN));
        users.add(new User("U2", "reception@aurelia.com", "reception123", "Front Desk Receptionist", "0000000001", UserRole.RECEPTION));
    }

    public synchronized User authenticate(String email, String password) {
        for (User u : users) {
            if (u.getEmail().equalsIgnoreCase(email.trim()) && u.getPassword().equals(password)) {
                return u;
            }
        }
        return null;
    }

    public synchronized User registerUser(String email, String password, String name, String phone, UserRole role) throws Exception {
        if (email == null || email.trim().isEmpty() || password == null || password.trim().isEmpty()) {
            throw new IllegalArgumentException("Email and password are required.");
        }
        
        for (User u : users) {
            if (u.getEmail().equalsIgnoreCase(email.trim())) {
                throw new IllegalArgumentException("User with this email already exists.");
            }
        }

        String id = "U" + ((int)(Math.random() * 900) + 100);
        User newUser = new User(id, email.trim(), password, name.trim(), phone.trim(), role);
        users.add(newUser);
        saveUsers();
        return newUser;
    }

    public synchronized User getUserByEmail(String email) {
        for (User u : users) {
            if (u.getEmail().equalsIgnoreCase(email)) {
                return u;
            }
        }
        return null;
    }
}
