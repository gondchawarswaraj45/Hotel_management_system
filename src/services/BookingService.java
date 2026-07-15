package services;

import models.Booking;
import models.BookingStatus;
import models.Room;
import models.RoomType;
import utils.JsonUtils;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.DayOfWeek;
import java.time.Month;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class BookingService {
    private final Path filePath = Paths.get("data", "bookings.json");
    private final List<Booking> bookings = new ArrayList<>();

    public BookingService() {
        try {
            initDataDir();
            loadBookings();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private void initDataDir() throws IOException {
        Path dataDir = Paths.get("data");
        if (!Files.exists(dataDir)) {
            Files.createDirectories(dataDir);
        }
    }

    private synchronized void loadBookings() {
        bookings.clear();
        if (!Files.exists(filePath)) {
            return;
        }

        try {
            String content = new String(Files.readAllBytes(filePath), "UTF-8");
            List<Map<String, String>> parsed = JsonUtils.parseArray(content);
            for (Map<String, String> map : parsed) {
                String id = map.get("id");
                String roomId = map.get("roomId");
                String guestName = map.get("guestName");
                String guestEmail = map.get("guestEmail");
                String guestPhone = map.get("guestPhone");
                LocalDate checkIn = LocalDate.parse(map.get("checkIn"));
                LocalDate checkOut = LocalDate.parse(map.get("checkOut"));
                double totalAmount = Double.parseDouble(map.get("totalAmount"));
                BookingStatus status = BookingStatus.valueOf(map.get("status"));
                LocalDateTime createdAt = LocalDateTime.parse(map.get("createdAt"));
                String specialRequests = map.get("specialRequests");
                double refundAmount = Double.parseDouble(map.get("refundAmount"));

                Booking booking = new Booking(id, roomId, guestName, guestEmail, guestPhone, 
                                              checkIn, checkOut, totalAmount, status, createdAt, 
                                              specialRequests, refundAmount);
                bookings.add(booking);
            }
        } catch (Exception e) {
            System.err.println("Error loading bookings: " + e.getMessage());
        }
    }

    public synchronized void saveBookings() {
        try {
            StringBuilder sb = new StringBuilder("[\n");
            for (int i = 0; i < bookings.size(); i++) {
                sb.append("  ").append(bookings.get(i).toJson());
                if (i < bookings.size() - 1) sb.append(",\n");
            }
            sb.append("\n]");
            Files.write(filePath, sb.toString().getBytes("UTF-8"));
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public synchronized List<Booking> getAllBookings() {
        return new ArrayList<>(bookings);
    }

    public synchronized Booking getBookingById(String id) {
        for (Booking b : bookings) {
            if (b.getId().equalsIgnoreCase(id)) {
                return b;
            }
        }
        return null;
    }

    public synchronized List<Booking> getBookingsByEmail(String email) {
        List<Booking> result = new ArrayList<>();
        for (Booking b : bookings) {
            if (b.getGuestEmail().equalsIgnoreCase(email)) {
                result.add(b);
            }
        }
        return result;
    }

    // Availability conflict checker
    public synchronized boolean isRoomAvailable(String roomId, LocalDate checkIn, LocalDate checkOut) {
        for (Booking b : bookings) {
            if (b.getRoomId().equals(roomId) && 
                (b.getStatus() == BookingStatus.CONFIRMED || b.getStatus() == BookingStatus.CHECKED_IN)) {
                
                // Overlap condition: (StartA < EndB) and (EndA > StartB)
                if (checkIn.isBefore(b.getCheckOut()) && checkOut.isAfter(b.getCheckIn())) {
                    return false;
                }
            }
        }
        return true;
    }

    // Comprehensive Pricing Engine
    public double calculatePrice(Room room, LocalDate checkIn, LocalDate checkOut, String promoCode, PriceBreakdown breakdown) {
        double total = 0.0;
        int nights = 0;
        int weekendNights = 0;
        int peakNights = 0;
        double baseRate = room.getPricePerNight();

        LocalDate current = checkIn;
        while (current.isBefore(checkOut)) {
            nights++;
            double nightRate = baseRate;
            
            // Weekend surcharge: Friday and Saturday nights (+15%)
            DayOfWeek day = current.getDayOfWeek();
            boolean isWeekend = (day == DayOfWeek.FRIDAY || day == DayOfWeek.SATURDAY);
            if (isWeekend) {
                nightRate *= 1.15;
                weekendNights++;
            }

            // Peak season surcharge: June, July, August, December (+20%)
            Month month = current.getMonth();
            boolean isPeak = (month == Month.JUNE || month == Month.JULY || month == Month.AUGUST || month == Month.DECEMBER);
            if (isPeak) {
                nightRate *= 1.20;
                peakNights++;
            }

            total += nightRate;
            current = current.plusDays(1);
        }

        double subtotal = total;
        double discount = 0.0;

        // Apply discount codes
        if (promoCode != null && !promoCode.trim().isEmpty()) {
            promoCode = promoCode.trim().toUpperCase();
            if (promoCode.equals("WELCOME10")) {
                discount = subtotal * 0.10;
            } else if (promoCode.equals("LONGSTAY15") && nights >= 4) {
                discount = subtotal * 0.15;
            } else if (promoCode.equals("LUXURY20") && room.getType() == RoomType.SUITE) {
                discount = subtotal * 0.20;
            }
        }

        double finalTotal = subtotal - discount;

        if (breakdown != null) {
            breakdown.baseRate = baseRate;
            breakdown.nights = nights;
            breakdown.weekendNights = weekendNights;
            breakdown.peakNights = peakNights;
            breakdown.subtotal = subtotal;
            breakdown.discount = discount;
            breakdown.total = finalTotal;
        }

        return finalTotal;
    }

    public synchronized Booking createBooking(Room room, String name, String email, String phone, 
                                              LocalDate checkIn, LocalDate checkOut, int guests,
                                              String specialRequests, String promoCode) throws Exception {
        // Validations
        if (checkIn == null || checkOut == null) {
            throw new IllegalArgumentException("Check-in and Check-out dates are required.");
        }
        if (checkIn.isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Check-in date cannot be in the past.");
        }
        if (!checkOut.isAfter(checkIn)) {
            throw new IllegalArgumentException("Check-out date must be after check-in date.");
        }
        if (guests <= 0) {
            throw new IllegalArgumentException("Number of guests must be at least 1.");
        }
        if (guests > room.getCapacity()) {
            throw new IllegalArgumentException("Number of guests exceeds room capacity of " + room.getCapacity() + ".");
        }
        if (room.isOutOfService()) {
            throw new IllegalArgumentException("Room is currently out of service.");
        }
        if (!isRoomAvailable(room.getId(), checkIn, checkOut)) {
            throw new IllegalArgumentException("Room is already booked for these dates.");
        }

        PriceBreakdown pb = new PriceBreakdown();
        double total = calculatePrice(room, checkIn, checkOut, promoCode, pb);

        String id = generateBookingId();
        Booking booking = new Booking(id, room.getId(), name, email, phone, checkIn, checkOut, total, specialRequests);
        bookings.add(booking);
        saveBookings();
        return booking;
    }

    public synchronized Booking cancelBooking(String bookingId) throws Exception {
        Booking b = getBookingById(bookingId);
        if (b == null) {
            throw new IllegalArgumentException("Booking not found.");
        }
        if (b.getStatus() == BookingStatus.CANCELLED) {
            throw new IllegalArgumentException("Booking is already cancelled.");
        }
        if (b.getStatus() == BookingStatus.COMPLETED) {
            throw new IllegalArgumentException("Completed bookings cannot be cancelled.");
        }

        // Calculate refund amount
        // Policy: Check-in starts at 14:00 (2:00 PM) on the check-in date.
        LocalDateTime checkInTime = b.getCheckIn().atTime(14, 0);
        LocalDateTime now = LocalDateTime.now();
        Duration duration = Duration.between(now, checkInTime);
        long hours = duration.toHours();

        double refund;
        if (hours >= 48) {
            refund = b.getTotalAmount(); // 100% refund
        } else if (hours >= 24) {
            refund = b.getTotalAmount() * 0.5; // 50% refund
        } else {
            refund = 0.0; // 0% refund
        }

        b.setStatus(BookingStatus.CANCELLED);
        b.setRefundAmount(refund);
        saveBookings();
        return b;
    }

    private String generateBookingId() {
        int rand = (int)(Math.random() * 900000) + 100000;
        return "BK-" + rand;
    }

    public static class PriceBreakdown {
        public double baseRate;
        public int nights;
        public int weekendNights;
        public int peakNights;
        public double subtotal;
        public double discount;
        public double total;

        public String toJson() {
            return "{" +
                    "\"baseRate\":" + baseRate +
                    ",\"nights\":" + nights +
                    ",\"weekendNights\":" + weekendNights +
                    ",\"peakNights\":" + peakNights +
                    ",\"subtotal\":" + subtotal +
                    ",\"discount\":" + discount +
                    ",\"total\":" + total +
                    "}";
        }
    }
}
