package models;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

public class Booking {
    private String id;
    private String roomId;
    private String guestName;
    private String guestEmail;
    private String guestPhone;
    private LocalDate checkIn;
    private LocalDate checkOut;
    private double totalAmount;
    private BookingStatus status;
    private LocalDateTime createdAt;
    private String specialRequests;
    private double refundAmount;

    public Booking(String id, String roomId, String guestName, String guestEmail, String guestPhone, 
                   LocalDate checkIn, LocalDate checkOut, double totalAmount, String specialRequests) {
        this.id = id;
        this.roomId = roomId;
        this.guestName = guestName;
        this.guestEmail = guestEmail;
        this.guestPhone = guestPhone;
        this.checkIn = checkIn;
        this.checkOut = checkOut;
        this.totalAmount = totalAmount;
        this.status = BookingStatus.CONFIRMED;
        this.createdAt = LocalDateTime.now();
        this.specialRequests = specialRequests;
        this.refundAmount = 0.0;
    }

    public Booking(String id, String roomId, String guestName, String guestEmail, String guestPhone,
                   LocalDate checkIn, LocalDate checkOut, double totalAmount, BookingStatus status,
                   LocalDateTime createdAt, String specialRequests, double refundAmount) {
        this.id = id;
        this.roomId = roomId;
        this.guestName = guestName;
        this.guestEmail = guestEmail;
        this.guestPhone = guestPhone;
        this.checkIn = checkIn;
        this.checkOut = checkOut;
        this.totalAmount = totalAmount;
        this.status = status;
        this.createdAt = createdAt;
        this.specialRequests = specialRequests;
        this.refundAmount = refundAmount;
    }

    // Getters and setters
    public String getId() { return id; }
    public String getRoomId() { return roomId; }
    public String getGuestName() { return guestName; }
    public String getGuestEmail() { return guestEmail; }
    public String getGuestPhone() { return guestPhone; }
    public LocalDate getCheckIn() { return checkIn; }
    public LocalDate getCheckOut() { return checkOut; }
    public double getTotalAmount() { return totalAmount; }
    public BookingStatus getStatus() { return status; }
    public void setStatus(BookingStatus status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public String getSpecialRequests() { return specialRequests; }
    public double getRefundAmount() { return refundAmount; }
    public void setRefundAmount(double refundAmount) { this.refundAmount = refundAmount; }

    public String toJson() {
        DateTimeFormatter dateFormatter = DateTimeFormatter.ISO_LOCAL_DATE;
        DateTimeFormatter dateTimeFormatter = DateTimeFormatter.ISO_LOCAL_DATE_TIME;

        return "{" +
                "\"id\":\"" + escapeJson(id) + "\"" +
                ",\"roomId\":\"" + escapeJson(roomId) + "\"" +
                ",\"guestName\":\"" + escapeJson(guestName) + "\"" +
                ",\"guestEmail\":\"" + escapeJson(guestEmail) + "\"" +
                ",\"guestPhone\":\"" + escapeJson(guestPhone) + "\"" +
                ",\"checkIn\":\"" + checkIn.format(dateFormatter) + "\"" +
                ",\"checkOut\":\"" + checkOut.format(dateFormatter) + "\"" +
                ",\"totalAmount\":" + totalAmount +
                ",\"status\":\"" + status.name() + "\"" +
                ",\"createdAt\":\"" + createdAt.format(dateTimeFormatter) + "\"" +
                ",\"specialRequests\":\"" + escapeJson(specialRequests) + "\"" +
                ",\"refundAmount\":" + refundAmount +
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
