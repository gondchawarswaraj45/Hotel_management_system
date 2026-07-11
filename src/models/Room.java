package models;

import java.util.List;

public class Room {
    private String id;
    private String number;
    private RoomType type;
    private double pricePerNight;
    private int capacity;
    private String description;
    private List<String> amenities;
    private String imageUrl;
    private boolean outOfService;

    public Room(String id, String number, RoomType type, double pricePerNight, int capacity, String description, List<String> amenities, String imageUrl) {
        this.id = id;
        this.number = number;
        this.type = type;
        this.pricePerNight = pricePerNight;
        this.capacity = capacity;
        this.description = description;
        this.amenities = amenities;
        this.imageUrl = imageUrl;
        this.outOfService = false;
    }

    // Getters and setters
    public String getId() { return id; }
    public String getNumber() { return number; }
    public void setNumber(String number) { this.number = number; }
    public RoomType getType() { return type; }
    public void setType(RoomType type) { this.type = type; }
    public double getPricePerNight() { return pricePerNight; }
    public void setPricePerNight(double pricePerNight) { this.pricePerNight = pricePerNight; }
    public int getCapacity() { return capacity; }
    public void setCapacity(int capacity) { this.capacity = capacity; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public List<String> getAmenities() { return amenities; }
    public void setAmenities(List<String> amenities) { this.amenities = amenities; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public boolean isOutOfService() { return outOfService; }
    public void setOutOfService(boolean outOfService) { this.outOfService = outOfService; }

    public String toJson() {
        StringBuilder ams = new StringBuilder("[");
        for (int i = 0; i < amenities.size(); i++) {
            ams.append("\"").append(escapeJson(amenities.get(i))).append("\"");
            if (i < amenities.size() - 1) ams.append(",");
        }
        ams.append("]");

        return "{" +
                "\"id\":\"" + escapeJson(id) + "\"" +
                ",\"number\":\"" + escapeJson(number) + "\"" +
                ",\"type\":\"" + type.name() + "\"" +
                ",\"pricePerNight\":" + pricePerNight +
                ",\"capacity\":" + capacity +
                ",\"description\":\"" + escapeJson(description) + "\"" +
                ",\"amenities\":" + ams.toString() +
                ",\"imageUrl\":\"" + escapeJson(imageUrl) + "\"" +
                ",\"outOfService\":" + outOfService +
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
