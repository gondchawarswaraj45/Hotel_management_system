package services;

import models.Room;
import models.RoomType;
import utils.JsonUtils;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

public class RoomService {
    private final Path filePath = Paths.get("data", "rooms.json");
    private final List<Room> rooms = new ArrayList<>();

    public RoomService() {
        try {
            initDataDir();
            loadRooms();
        } catch (Exception e) {
            e.printStackTrace();
            populateDefaultRooms();
        }
    }

    private void initDataDir() throws IOException {
        Path dataDir = Paths.get("data");
        if (!Files.exists(dataDir)) {
            Files.createDirectories(dataDir);
        }
    }

    private synchronized void loadRooms() {
        rooms.clear();
        if (!Files.exists(filePath)) {
            populateDefaultRooms();
            saveRooms();
            return;
        }

        try {
            String content = new String(Files.readAllBytes(filePath), "UTF-8");
            List<Map<String, String>> parsedRooms = JsonUtils.parseArray(content);
            for (Map<String, String> map : parsedRooms) {
                String id = map.get("id");
                String number = map.get("number");
                RoomType type = RoomType.valueOf(map.get("type"));
                double price = Double.parseDouble(map.get("pricePerNight"));
                int capacity = Integer.parseInt(map.get("capacity"));
                String description = map.get("description");
                List<String> amenities = JsonUtils.parseStringArray(map.get("amenities"));
                String imageUrl = map.get("imageUrl");
                boolean outOfService = Boolean.parseBoolean(map.get("outOfService"));

                Room room = new Room(id, number, type, price, capacity, description, amenities, imageUrl);
                room.setOutOfService(outOfService);
                rooms.add(room);
            }
        } catch (Exception e) {
            System.err.println("Error loading rooms, resetting to defaults: " + e.getMessage());
            populateDefaultRooms();
            saveRooms();
        }
    }

    public synchronized void saveRooms() {
        try {
            StringBuilder sb = new StringBuilder("[\n");
            for (int i = 0; i < rooms.size(); i++) {
                sb.append("  ").append(rooms.get(i).toJson());
                if (i < rooms.size() - 1) sb.append(",\n");
            }
            sb.append("\n]");
            Files.write(filePath, sb.toString().getBytes("UTF-8"));
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private void populateDefaultRooms() {
        rooms.clear();
        rooms.add(new Room("R1", "101", RoomType.SINGLE, 80.0, 1, 
            "Cozy single room with a garden view, perfect for solo travelers looking for quiet luxury.",
            Arrays.asList("Wi-Fi", "AC", "TV", "Coffee Maker", "Workspace"), "room-single-1"));
        rooms.add(new Room("R2", "102", RoomType.SINGLE, 95.0, 1, 
            "Premium solo sanctuary equipped with soundproof windows and an ergonomic workspace.",
            Arrays.asList("Wi-Fi", "AC", "TV", "Mini-bar", "Workspace", "Room Service"), "room-single-2"));
            
        rooms.add(new Room("R3", "201", RoomType.DOUBLE, 120.0, 2, 
            "Spacious double room featuring a plush king-size bed and modern luxury amenities, ideal for couples.",
            Arrays.asList("Wi-Fi", "AC", "TV", "Mini-bar", "Room Service"), "room-double-1"));
        rooms.add(new Room("R4", "202", RoomType.DOUBLE, 140.0, 2, 
            "Elegant double room featuring a private balcony with panoramic city skyline views.",
            Arrays.asList("Wi-Fi", "AC", "TV", "Mini-bar", "Balcony", "Room Service"), "room-double-2"));

        rooms.add(new Room("R5", "301", RoomType.DELUXE, 180.0, 2, 
            "Lavish deluxe room with a seating parlor, marble bathroom, and floor-to-ceiling ocean views.",
            Arrays.asList("Wi-Fi", "AC", "TV", "Mini-bar", "Bathtub", "Ocean View", "Room Service"), "room-deluxe-1"));
        rooms.add(new Room("R6", "302", RoomType.DELUXE, 200.0, 3, 
            "Expansive deluxe room with an additional daybed, custom bath salts, and high-end services.",
            Arrays.asList("Wi-Fi", "AC", "TV", "Mini-bar", "Bathtub", "Daybed", "Room Service"), "room-deluxe-2"));

        rooms.add(new Room("R7", "401", RoomType.SUITE, 320.0, 4, 
            "Magnificent suite offering a private dining area, a fully equipped kitchenette, and a Jacuzzi tub.",
            Arrays.asList("Wi-Fi", "AC", "TV", "Mini-bar", "Bathtub", "Jacuzzi", "Kitchenette", "Balcony", "24/7 Butler"), "room-suite-1"));
        rooms.add(new Room("R8", "402", RoomType.SUITE, 450.0, 4, 
            "The Presidential Suite. Ultimate high-end luxury with private terrace, personal bar, and direct infinity pool access.",
            Arrays.asList("Wi-Fi", "AC", "TV", "Mini-bar", "Bathtub", "Jacuzzi", "Private Terrace", "Kitchenette", "24/7 Butler"), "room-suite-2"));
    }

    public synchronized List<Room> getAllRooms() {
        return new ArrayList<>(rooms);
    }

    public synchronized Room getRoomById(String id) {
        for (Room room : rooms) {
            if (room.getId().equals(id)) {
                return room;
            }
        }
        return null;
    }

    public synchronized boolean addRoom(Room room) {
        for (Room r : rooms) {
            if (r.getNumber().equals(room.getNumber())) {
                return false;
            }
        }
        rooms.add(room);
        saveRooms();
        return true;
    }

    public synchronized boolean updateRoom(Room room) {
        for (int i = 0; i < rooms.size(); i++) {
            if (rooms.get(i).getId().equals(room.getId())) {
                rooms.set(i, room);
                saveRooms();
                return true;
            }
        }
        return false;
    }

    public synchronized boolean deleteRoom(String id) {
        boolean removed = false;
        for (int i = 0; i < rooms.size(); i++) {
            if (rooms.get(i).getId().equals(id)) {
                rooms.remove(i);
                removed = true;
                break;
            }
        }
        if (removed) {
            saveRooms();
        }
        return removed;
    }
}
