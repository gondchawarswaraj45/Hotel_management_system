package models;

public class User {
    private String id;
    private String email;
    private String password;
    private String name;
    private String phone;
    private UserRole role;

    public User(String id, String email, String password, String name, String phone, UserRole role) {
        this.id = id;
        this.email = email;
        this.password = password;
        this.name = name;
        this.phone = phone;
        this.role = role;
    }

    public String getId() { return id; }
    public String getEmail() { return email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public UserRole getRole() { return role; }
    public void setRole(UserRole role) { this.role = role; }

    public String toJson() {
        return "{" +
                "\"id\":\"" + escapeJson(id) + "\"" +
                ",\"email\":\"" + escapeJson(email) + "\"" +
                ",\"name\":\"" + escapeJson(name) + "\"" +
                ",\"phone\":\"" + escapeJson(phone) + "\"" +
                ",\"role\":\"" + role.name() + "\"" +
                "}";
    }

    public String toDbJson() {
        return "{" +
                "\"id\":\"" + escapeJson(id) + "\"" +
                ",\"email\":\"" + escapeJson(email) + "\"" +
                ",\"password\":\"" + escapeJson(password) + "\"" +
                ",\"name\":\"" + escapeJson(name) + "\"" +
                ",\"phone\":\"" + escapeJson(phone) + "\"" +
                ",\"role\":\"" + role.name() + "\"" +
                "}";
    }

    private String escapeJson(String s) {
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
