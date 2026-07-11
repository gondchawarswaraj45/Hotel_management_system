import utils.JsonUtils;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

public class VerifyApis {
    private static final String BASE_URL = "http://localhost:8080/api";

    public static void main(String[] args) {
        try {
            System.out.println("==================================================");
            System.out.println("           STARTING API WORKFLOW TESTS            ");
            System.out.println("==================================================");
            testWorkflow();
            System.out.println("==================================================");
        } catch (Exception e) {
            System.err.println("\n[ERROR] TEST WORKFLOW FAILED:");
            e.printStackTrace();
            System.exit(1);
        }
    }

    private static void testWorkflow() throws Exception {
        System.out.println("--- 1. Testing Customer Registration ---");
        String regPayload = "{" +
                "\"email\":\"john.doe@gmail.com\"," +
                "\"password\":\"johnpassword\"," +
                "\"name\":\"John Doe\"," +
                "\"phone\":\"9876543210\"" +
                "}";
        try {
            String res = makeRequest("/auth/register", "POST", regPayload, null);
            System.out.println("Registration Success: " + res);
        } catch (IOException e) {
            System.out.println("Registration might have run before or failed: " + e.getMessage());
        }

        System.out.println("\n--- 2. Testing Customer Login ---");
        String loginPayload = "{" +
                "\"username\":\"john.doe@gmail.com\"," +
                "\"password\":\"johnpassword\"" +
                "}";
        String loginResStr = makeRequest("/auth/login", "POST", loginPayload, null);
        System.out.println("Login Success: " + loginResStr);
        Map<String, String> loginRes = JsonUtils.parseObject(loginResStr);
        String customerToken = loginRes.get("token");
        
        assertEqual(loginRes.get("role"), "CUSTOMER");
        assertEqual(loginRes.get("phone"), "9876543210");
        System.out.println("Verified role is CUSTOMER and phone matches.");

        System.out.println("\n--- 3. Testing Receptionist Login ---");
        String receptionPayload = "{" +
                "\"username\":\"reception\"," +
                "\"password\":\"reception123\"" +
                "}";
        String receptionResStr = makeRequest("/auth/login", "POST", receptionPayload, null);
        System.out.println("Receptionist Login Success: " + receptionResStr);
        Map<String, String> receptionRes = JsonUtils.parseObject(receptionResStr);
        String receptionToken = receptionRes.get("token");
        assertEqual(receptionRes.get("role"), "RECEPTION");

        System.out.println("\n--- 4. Testing Admin Login ---");
        String adminPayload = "{" +
                "\"username\":\"admin\"," +
                "\"password\":\"admin123\"" +
                "}";
        String adminResStr = makeRequest("/auth/login", "POST", adminPayload, null);
        System.out.println("Admin Login Success: " + adminResStr);
        Map<String, String> adminRes = JsonUtils.parseObject(adminResStr);
        String adminToken = adminRes.get("token");
        assertEqual(adminRes.get("role"), "ADMIN");

        System.out.println("\n--- 5. Get Rooms ---");
        String roomsStr = makeRequest("/rooms", "GET", null, null);
        List<Map<String, String>> rooms = JsonUtils.parseArray(roomsStr);
        System.out.println("Found " + rooms.size() + " rooms.");
        if (rooms.isEmpty()) {
            throw new RuntimeException("No rooms found in database!");
        }
        Map<String, String> firstRoom = rooms.get(0);
        String roomId = firstRoom.get("id");
        String roomNum = firstRoom.get("number");
        System.out.println("Using Room " + roomNum + " (ID: " + roomId + ") for booking tests.");

        System.out.println("\n--- 6. Creating Booking as Customer ---");
        String bookingPayload = "{" +
                "\"roomId\":\"" + roomId + "\"," +
                "\"guestName\":\"John Doe\"," +
                "\"guestEmail\":\"john.doe@gmail.com\"," +
                "\"guestPhone\":\"9876543210\"," +
                "\"checkIn\":\"2026-08-10\"," +
                "\"checkOut\":\"2026-08-12\"," +
                "\"guests\":1," +
                "\"specialRequests\":\"Feather pillows please\"," +
                "\"promoCode\":\"WELCOME10\"" +
                "}";
        String bookingResStr = makeRequest("/bookings", "POST", bookingPayload, customerToken);
        System.out.println("Booking Created: " + bookingResStr);
        Map<String, String> bookingRes = JsonUtils.parseObject(bookingResStr);
        String bookingId = bookingRes.get("id");
        System.out.println("Created Booking ID: " + bookingId + " with status " + bookingRes.get("status"));
        assertEqual(bookingRes.get("status"), "CONFIRMED");

        System.out.println("\n--- 7. Fetching Bookings as Customer (Filtered) ---");
        String customerBookingsStr = makeRequest("/bookings", "GET", null, customerToken);
        List<Map<String, String>> customerBookings = JsonUtils.parseArray(customerBookingsStr);
        System.out.println("Customer John Doe retrieved " + customerBookings.size() + " bookings.");
        for (Map<String, String> cb : customerBookings) {
            assertEqual(cb.get("guestEmail"), "john.doe@gmail.com");
        }
        System.out.println("Verified customer only sees their own bookings.");

        System.out.println("\n--- 8. Fetching Bookings as Receptionist (Unfiltered) ---");
        String receptionBookingsStr = makeRequest("/bookings", "GET", null, receptionToken);
        List<Map<String, String>> receptionBookings = JsonUtils.parseArray(receptionBookingsStr);
        System.out.println("Receptionist retrieved " + receptionBookings.size() + " bookings.");
        boolean bookingFoundInReception = false;
        for (Map<String, String> rb : receptionBookings) {
            if (bookingId.equals(rb.get("id"))) {
                bookingFoundInReception = true;
                break;
            }
        }
        if (!bookingFoundInReception) {
            throw new RuntimeException("Assertion failed: Booking " + bookingId + " not visible to receptionist.");
        }
        System.out.println("Verified receptionist can see John's booking.");

        System.out.println("\n--- 9. Processing Check-In (by Staff) ---");
        String checkinPayload = "{\"bookingId\":\"" + bookingId + "\"}";
        String checkinResStr = makeRequest("/bookings/checkin", "POST", checkinPayload, receptionToken);
        System.out.println("Check-In Success: " + checkinResStr);
        Map<String, String> checkinRes = JsonUtils.parseObject(checkinResStr);
        assertEqual(checkinRes.get("status"), "CHECKED_IN");

        System.out.println("\n--- 10. Processing Check-Out (by Staff) ---");
        String checkoutPayload = "{\"bookingId\":\"" + bookingId + "\"}";
        String checkoutResStr = makeRequest("/bookings/checkout", "POST", checkoutPayload, receptionToken);
        System.out.println("Check-Out Success: " + checkoutResStr);
        Map<String, String> checkoutRes = JsonUtils.parseObject(checkoutResStr);
        assertEqual(checkoutRes.get("status"), "COMPLETED");

        System.out.println("\nALL API WORKFLOW TESTS PASSED SUCCESSFULLY!");
    }

    private static String makeRequest(String path, String method, String body, String token) throws Exception {
        URL url = new URL(BASE_URL + path);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setRequestMethod(method);
        conn.setRequestProperty("Content-Type", "application/json");
        conn.setRequestProperty("Accept", "application/json");
        if (token != null) {
            conn.setRequestProperty("Authorization", "Bearer " + token);
        }

        if (body != null && !body.isEmpty()) {
            conn.setDoOutput(true);
            try (OutputStream os = conn.getOutputStream()) {
                byte[] input = body.getBytes(StandardCharsets.UTF_8);
                os.write(input, 0, input.length);
            }
        }

        int status = conn.getResponseCode();
        InputStream is;
        if (status >= 200 && status < 300) {
            is = conn.getInputStream();
        } else {
            is = conn.getErrorStream();
        }

        if (is == null) {
            if (status >= 400) {
                throw new IOException("HTTP Error " + status + " with no error stream");
            }
            return "";
        }

        try (BufferedReader br = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8))) {
            StringBuilder response = new StringBuilder();
            String responseLine;
            while ((responseLine = br.readLine()) != null) {
                response.append(responseLine.trim());
            }
            String resStr = response.toString();
            if (status >= 400) {
                throw new IOException("HTTP Error " + status + " for " + method + " " + path + ": " + resStr);
            }
            return resStr;
        }
    }

    private static void assertEqual(Object actual, Object expected) {
        if (actual == null && expected == null) return;
        if (actual != null && actual.equals(expected)) return;
        throw new RuntimeException("Assertion failed: Expected [" + expected + "], but got [" + actual + "]");
    }
}
