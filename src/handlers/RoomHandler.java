package handlers;

import com.sun.net.httpserver.HttpExchange;
import models.Room;
import models.RoomType;
import services.BookingService;
import services.RoomService;
import utils.JsonUtils;

import java.io.IOException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

public class RoomHandler extends ApiHandler {
    private final RoomService roomService;
    private final BookingService bookingService;

    public RoomHandler(RoomService roomService, BookingService bookingService) {
        this.roomService = roomService;
        this.bookingService = bookingService;
    }

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        if (handlePreflight(exchange)) {
            return;
        }

        String method = exchange.getRequestMethod();
        try {
            if (method.equalsIgnoreCase("GET")) {
                handleGet(exchange);
            } else if (method.equalsIgnoreCase("POST")) {
                handlePost(exchange);
            } else if (method.equalsIgnoreCase("DELETE")) {
                handleDelete(exchange);
            } else {
                sendError(exchange, 405, "Method Not Allowed");
            }
        } catch (Exception e) {
            e.printStackTrace();
            sendError(exchange, 500, "Internal Server Error: " + e.getMessage());
        }
    }

    private void handleGet(HttpExchange exchange) throws IOException {
        String query = exchange.getRequestURI().getQuery();
        Map<String, String> params = parseQueryParams(query);

        List<Room> allRooms = roomService.getAllRooms();
        List<Room> result = new ArrayList<>();

        if (params.containsKey("checkIn") && params.containsKey("checkOut")) {
            LocalDate checkIn;
            LocalDate checkOut;
            try {
                checkIn = LocalDate.parse(params.get("checkIn"));
                checkOut = LocalDate.parse(params.get("checkOut"));
            } catch (Exception e) {
                sendError(exchange, 400, "Invalid date format. Use YYYY-MM-DD.");
                return;
            }

            int guests = 1;
            if (params.containsKey("guests")) {
                try {
                    guests = Integer.parseInt(params.get("guests"));
                } catch (Exception e) {
                    sendError(exchange, 400, "Invalid guest count.");
                    return;
                }
            }

            RoomType selectedType = null;
            if (params.containsKey("roomType") && !params.get("roomType").trim().isEmpty()) {
                try {
                    selectedType = RoomType.valueOf(params.get("roomType").trim().toUpperCase());
                } catch (IllegalArgumentException e) {
                    sendError(exchange, 400, "Invalid room type.");
                    return;
                }
            }

            for (Room room : allRooms) {
                if (room.isOutOfService()) continue;
                if (room.getCapacity() < guests) continue;
                if (selectedType != null && room.getType() != selectedType) continue;

                // Check dates booking overlap
                if (bookingService.isRoomAvailable(room.getId(), checkIn, checkOut)) {
                    result.add(room);
                }
            }
        } else {
            result = allRooms;
        }

        // Convert list of rooms to JSON manually
        StringBuilder sb = new StringBuilder("[\n");
        for (int i = 0; i < result.size(); i++) {
            sb.append("  ").append(result.get(i).toJson());
            if (i < result.size() - 1) sb.append(",\n");
        }
        sb.append("\n]");

        sendJson(exchange, 200, sb.toString());
    }

    private void handlePost(HttpExchange exchange) throws IOException {
        if (!checkAdminAuth(exchange)) {
            sendError(exchange, 401, "Unauthorized");
            return;
        }

        String body = readBody(exchange);
        Map<String, String> map = JsonUtils.parseObject(body);

        String id = map.get("id");
        String number = map.get("number");
        String typeStr = map.get("type");
        String priceStr = map.get("pricePerNight");
        String capacityStr = map.get("capacity");
        String description = map.get("description");
        String amenitiesStr = map.get("amenities"); // Expected as comma separated in client POST
        String imageUrl = map.get("imageUrl");
        String outOfServiceStr = map.get("outOfService");

        if (number == null || typeStr == null || priceStr == null || capacityStr == null) {
            sendError(exchange, 400, "Missing required fields.");
            return;
        }

        RoomType type;
        double price;
        int capacity;
        try {
            type = RoomType.valueOf(typeStr.toUpperCase());
            price = Double.parseDouble(priceStr);
            capacity = Integer.parseInt(capacityStr);
        } catch (Exception e) {
            sendError(exchange, 400, "Invalid number format or room type.");
            return;
        }

        List<String> amenities = new ArrayList<>();
        if (amenitiesStr != null && !amenitiesStr.trim().isEmpty()) {
            String[] split = amenitiesStr.split(",");
            for (String s : split) {
                amenities.add(s.trim());
            }
        } else {
            amenities = Arrays.asList("Wi-Fi", "AC", "TV");
        }

        if (imageUrl == null || imageUrl.trim().isEmpty()) {
            imageUrl = "room-" + type.name().toLowerCase() + "-default";
        }

        boolean outOfService = Boolean.parseBoolean(outOfServiceStr);

        if (id == null || id.trim().isEmpty()) {
            // Create
            String newId = "R" + ((int)(Math.random() * 900) + 100);
            Room room = new Room(newId, number, type, price, capacity, description, amenities, imageUrl);
            room.setOutOfService(outOfService);

            if (roomService.addRoom(room)) {
                sendJson(exchange, 201, room.toJson());
            } else {
                sendError(exchange, 400, "Room number already exists.");
            }
        } else {
            // Update
            Room room = roomService.getRoomById(id);
            if (room == null) {
                sendError(exchange, 404, "Room not found.");
                return;
            }

            room.setNumber(number);
            room.setType(type);
            room.setPricePerNight(price);
            room.setCapacity(capacity);
            room.setDescription(description);
            room.setAmenities(amenities);
            room.setImageUrl(imageUrl);
            room.setOutOfService(outOfService);

            if (roomService.updateRoom(room)) {
                sendJson(exchange, 200, room.toJson());
            } else {
                sendError(exchange, 400, "Failed to update room.");
            }
        }
    }

    private void handleDelete(HttpExchange exchange) throws IOException {
        if (!checkAdminAuth(exchange)) {
            sendError(exchange, 401, "Unauthorized");
            return;
        }

        String query = exchange.getRequestURI().getQuery();
        Map<String, String> params = parseQueryParams(query);
        String id = params.get("id");

        if (id == null || id.trim().isEmpty()) {
            sendError(exchange, 400, "Missing room ID.");
            return;
        }

        if (roomService.deleteRoom(id)) {
            sendJson(exchange, 200, "{\"message\":\"Room deleted successfully.\"}");
        } else {
            sendError(exchange, 404, "Room not found.");
        }
    }
}
