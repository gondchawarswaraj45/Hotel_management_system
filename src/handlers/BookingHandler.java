package handlers;

import com.sun.net.httpserver.HttpExchange;
import models.Booking;
import models.Room;
import services.BookingService;
import services.RoomService;
import utils.JsonUtils;

import java.io.IOException;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public class BookingHandler extends ApiHandler {
    private final BookingService bookingService;
    private final RoomService roomService;

    public BookingHandler(BookingService bookingService, RoomService roomService) {
        this.bookingService = bookingService;
        this.roomService = roomService;
    }

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        if (handlePreflight(exchange)) {
            return;
        }

        String path = exchange.getRequestURI().getPath();
        String method = exchange.getRequestMethod();

        try {
            if (path.equals("/api/bookings")) {
                if (method.equalsIgnoreCase("GET")) {
                    handleGet(exchange);
                } else if (method.equalsIgnoreCase("POST")) {
                    handleCreate(exchange);
                } else {
                    sendError(exchange, 405, "Method Not Allowed");
                }
            } else if (path.equals("/api/bookings/cancel") && method.equalsIgnoreCase("POST")) {
                handleCancel(exchange);
            } else if (path.equals("/api/bookings/price") && method.equalsIgnoreCase("POST")) {
                handlePricePreview(exchange);
            } else if (path.equals("/api/bookings/checkin") && method.equalsIgnoreCase("POST")) {
                handleCheckIn(exchange);
            } else if (path.equals("/api/bookings/checkout") && method.equalsIgnoreCase("POST")) {
                handleCheckOut(exchange);
            } else {
                sendError(exchange, 404, "Endpoint Not Found");
            }
        } catch (Exception e) {
            e.printStackTrace();
            sendError(exchange, 500, "Internal Server Error: " + e.getMessage());
        }
    }

    private void handleGet(HttpExchange exchange) throws IOException {
        String query = exchange.getRequestURI().getQuery();
        Map<String, String> params = parseQueryParams(query);

        // Check if staff (admin or receptionist) is authorized
        if (checkStaffAuth(exchange)) {
            List<Booking> list = bookingService.getAllBookings();
            StringBuilder sb = new StringBuilder("[\n");
            for (int i = 0; i < list.size(); i++) {
                sb.append("  ").append(list.get(i).toJson());
                if (i < list.size() - 1) sb.append(",\n");
            }
            sb.append("\n]");
            sendJson(exchange, 200, sb.toString());
            return;
        }

        // Check if customer is authorized via Token
        String authHeader = exchange.getRequestHeaders().getFirst("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer secret-token-CUSTOMER-")) {
            String customerEmail = authHeader.substring("Bearer secret-token-CUSTOMER-".length()).trim();
            List<Booking> customerBookings = bookingService.getBookingsByEmail(customerEmail);
            StringBuilder sb = new StringBuilder("[\n");
            for (int i = 0; i < customerBookings.size(); i++) {
                sb.append("  ").append(customerBookings.get(i).toJson());
                if (i < customerBookings.size() - 1) sb.append(",\n");
            }
            sb.append("\n]");
            sendJson(exchange, 200, sb.toString());
            return;
        }

        // Guest check: must provide email and bookingId (backward compatibility)
        String email = params.get("email");
        String bookingId = params.get("bookingId");

        if (email == null || bookingId == null || email.trim().isEmpty() || bookingId.trim().isEmpty()) {
            sendError(exchange, 401, "Unauthorized");
            return;
        }

        Booking booking = bookingService.getBookingById(bookingId);
        if (booking != null && booking.getGuestEmail().equalsIgnoreCase(email.trim())) {
            sendJson(exchange, 200, booking.toJson());
        } else {
            sendError(exchange, 404, "Booking not found or incorrect details.");
        }
    }

    private void handleCheckIn(HttpExchange exchange) throws IOException {
        if (!checkStaffAuth(exchange)) {
            sendError(exchange, 401, "Unauthorized");
            return;
        }

        String body = readBody(exchange);
        Map<String, String> map = JsonUtils.parseObject(body);
        String bookingId = map.get("bookingId");

        if (bookingId == null || bookingId.trim().isEmpty()) {
            sendError(exchange, 400, "Missing bookingId.");
            return;
        }

        Booking booking = bookingService.getBookingById(bookingId);
        if (booking == null) {
            sendError(exchange, 404, "Booking not found.");
            return;
        }

        if (booking.getStatus() != models.BookingStatus.CONFIRMED) {
            sendError(exchange, 400, "Can only check in confirmed bookings. Current status: " + booking.getStatus());
            return;
        }

        booking.setStatus(models.BookingStatus.CHECKED_IN);
        bookingService.saveBookings();
        sendJson(exchange, 200, booking.toJson());
    }

    private void handleCheckOut(HttpExchange exchange) throws IOException {
        if (!checkStaffAuth(exchange)) {
            sendError(exchange, 401, "Unauthorized");
            return;
        }

        String body = readBody(exchange);
        Map<String, String> map = JsonUtils.parseObject(body);
        String bookingId = map.get("bookingId");

        if (bookingId == null || bookingId.trim().isEmpty()) {
            sendError(exchange, 400, "Missing bookingId.");
            return;
        }

        Booking booking = bookingService.getBookingById(bookingId);
        if (booking == null) {
            sendError(exchange, 404, "Booking not found.");
            return;
        }

        if (booking.getStatus() != models.BookingStatus.CHECKED_IN) {
            sendError(exchange, 400, "Can only check out currently checked-in guests. Current status: " + booking.getStatus());
            return;
        }

        booking.setStatus(models.BookingStatus.COMPLETED);
        bookingService.saveBookings();
        sendJson(exchange, 200, booking.toJson());
    }

    private void handleCreate(HttpExchange exchange) throws IOException {
        String body = readBody(exchange);
        Map<String, String> map = JsonUtils.parseObject(body);

        String roomId = map.get("roomId");
        String name = map.get("guestName");
        String email = map.get("guestEmail");
        String phone = map.get("guestPhone");
        String checkInStr = map.get("checkIn");
        String checkOutStr = map.get("checkOut");
        String guestsStr = map.get("guests");
        String specialRequests = map.get("specialRequests");
        String promoCode = map.get("promoCode");

        if (roomId == null || name == null || email == null || phone == null || 
            checkInStr == null || checkOutStr == null || guestsStr == null) {
            sendError(exchange, 400, "Missing required fields.");
            return;
        }

        Room room = roomService.getRoomById(roomId);
        if (room == null) {
            sendError(exchange, 404, "Room not found.");
            return;
        }

        LocalDate checkIn;
        LocalDate checkOut;
        int guests;
        try {
            checkIn = LocalDate.parse(checkInStr);
            checkOut = LocalDate.parse(checkOutStr);
            guests = Integer.parseInt(guestsStr);
        } catch (Exception e) {
            sendError(exchange, 400, "Invalid inputs: verify date formats (YYYY-MM-DD) and guest count.");
            return;
        }

        try {
            Booking booking = bookingService.createBooking(room, name, email, phone, checkIn, checkOut, guests, specialRequests, promoCode);
            sendJson(exchange, 201, booking.toJson());
        } catch (IllegalArgumentException e) {
            sendError(exchange, 400, e.getMessage());
        } catch (Exception e) {
            e.printStackTrace();
            sendError(exchange, 500, "Failed to create booking: " + e.getMessage());
        }
    }

    private void handleCancel(HttpExchange exchange) throws IOException {
        String body = readBody(exchange);
        Map<String, String> map = JsonUtils.parseObject(body);
        String bookingId = map.get("bookingId");

        if (bookingId == null || bookingId.trim().isEmpty()) {
            sendError(exchange, 400, "Missing bookingId.");
            return;
        }

        try {
            Booking booking = bookingService.cancelBooking(bookingId);
            sendJson(exchange, 200, booking.toJson());
        } catch (IllegalArgumentException e) {
            sendError(exchange, 400, e.getMessage());
        } catch (Exception e) {
            e.printStackTrace();
            sendError(exchange, 500, "Failed to cancel booking: " + e.getMessage());
        }
    }

    private void handlePricePreview(HttpExchange exchange) throws IOException {
        String body = readBody(exchange);
        Map<String, String> map = JsonUtils.parseObject(body);

        String roomId = map.get("roomId");
        String checkInStr = map.get("checkIn");
        String checkOutStr = map.get("checkOut");
        String promoCode = map.get("promoCode");

        if (roomId == null || checkInStr == null || checkOutStr == null) {
            sendError(exchange, 400, "Missing required parameters (roomId, checkIn, checkOut).");
            return;
        }

        Room room = roomService.getRoomById(roomId);
        if (room == null) {
            sendError(exchange, 404, "Room not found.");
            return;
        }

        LocalDate checkIn;
        LocalDate checkOut;
        try {
            checkIn = LocalDate.parse(checkInStr);
            checkOut = LocalDate.parse(checkOutStr);
        } catch (Exception e) {
            sendError(exchange, 400, "Invalid dates.");
            return;
        }

        if (!checkOut.isAfter(checkIn)) {
            sendError(exchange, 400, "Check-out date must be after check-in date.");
            return;
        }

        BookingService.PriceBreakdown pb = new BookingService.PriceBreakdown();
        bookingService.calculatePrice(room, checkIn, checkOut, promoCode, pb);

        sendJson(exchange, 200, pb.toJson());
    }
}
