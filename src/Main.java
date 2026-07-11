import com.sun.net.httpserver.HttpServer;
import handlers.AuthHandler;
import handlers.BookingHandler;
import handlers.RoomHandler;
import handlers.StaticFileHandler;
import services.BookingService;
import services.RoomService;
import services.UserService;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.util.concurrent.Executors;

public class Main {
    private static final int PORT = 8080;

    public static void main(String[] args) {
        try {
            System.out.println("==================================================");
            System.out.println("       LUXURY STAY HOTEL ROOM BOOKING SYSTEM      ");
            System.out.println("==================================================");
            System.out.println("Initializing Database Services...");
            
            RoomService roomService = new RoomService();
            BookingService bookingService = new BookingService();
            UserService userService = new UserService();

            System.out.println("Database Services Initialized successfully.");
            System.out.println("Creating HTTP server on port " + PORT + "...");
            
            HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);

            // Register handlers
            server.createContext("/", new StaticFileHandler());
            server.createContext("/api/rooms", new RoomHandler(roomService, bookingService));
            server.createContext("/api/bookings", new BookingHandler(bookingService, roomService));
            server.createContext("/api/auth", new AuthHandler(userService));

            // Set up a multi-threaded executor
            server.setExecutor(Executors.newFixedThreadPool(12));

            System.out.println("Starting Server...");
            server.start();
            
            System.out.println("\nServer started successfully!");
            System.out.println("Access the Hotel Booking website at: http://localhost:" + PORT);
            System.out.println("Admin Credentials: Username: admin | Password: admin123");
            System.out.println("==================================================");
            
        } catch (IOException e) {
            System.err.println("Fatal Error starting server: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
