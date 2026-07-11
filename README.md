# 🏨 The Aurelia Luxury Resort — Hotel Management & Room Booking System

An elegant, fully-featured hotel management and room reservation system designed for **The Aurelia Luxury Resort**. This project showcases a lightweight, self-contained architecture, coupling a high-performance, multi-threaded **pure Java HTTP server** with a premium, responsive **glassmorphic SPA (Single Page Application)** frontend.

---

## 🌟 Key Features

### 🔑 User Authentication & Roles
- **Multi-Role Access**: Separate views and functionalities for **Customers**, **Receptionists**, and **Admins**.
- **Secure Sessions**: Token-based authentication using custom HTTP authorization headers.
- **Easy Registration**: Smooth customer onboarding directly from the portal.

### 🛏️ Customer Suite Booking
- **Interactive Suite Catalog**: Browse handcrafted rooms (Deluxe Ocean, Presidential, Sunset Villa, etc.) with descriptions, amenities, and pricing.
- **Availability Engine**: Filter suites by check-in/check-out dates and guest occupancy.
- **Promo Discount System**: Save on reservations using promotional codes (e.g., `WELCOME10`).

### 💼 Staff & Operations Management
- **Receptionist Panel**: Instantly search/view bookings, process check-ins, and process check-outs.
- **Admin Dashboard**: Comprehensive stats (occupancy rate, revenue metrics) and room availability status.
- **Interactive Modals**: Seamless pop-ups for actions without full-page reloads.

---

## 🛠️ Technology Stack

### Backend
- **Core**: Pure Java 8 (`com.sun.net.httpserver.HttpServer`).
- **Database**: Custom JSON file-based database for persistence (`/data`).
- **Concurrency**: Thread-pool execution (`Executors.newFixedThreadPool(12)`) handling simultaneous API requests.
- **JSON Parser**: Lightweight parser/writer mapping Java objects to JSON.

### Frontend
- **Structure & Interface**: HTML5 & CSS3 with premium Glassmorphism design system.
- **Typography**: Beautiful combinations of *Playfair Display* (headings) and *Inter* (body text).
- **Icons**: FontAwesome 6 vector icons.
- **Routing**: Client-side Single Page Application (SPA) router implemented in vanilla JavaScript.

### Verification
- **Automated Testing**: Python script (`verify_apis.py`) using `urllib` to execute the full customer/staff workflow programmatically.

---

## 📁 Repository Structure

```
Hotel_management_system/
├── data/                 # JSON file databases
│   ├── bookings.json     # Bookings table
│   ├── rooms.json        # Room details and status
│   └── users.json        # User accounts and credentials
├── src/                  # Java Backend Source
│   ├── Main.java         # Server entry point and routing config
│   ├── handlers/         # HTTP handlers for API and static files
│   │   ├── ApiHandler.java
│   │   ├── AuthHandler.java
│   │   ├── BookingHandler.java
│   │   ├── RoomHandler.java
│   │   └── StaticFileHandler.java
│   ├── models/           # Data entity models
│   └── services/         # Business logic & persistence services
├── web/                  # SPA Frontend Source
│   ├── css/              # Premium Vanilla CSS styles
│   ├── js/               # Core routing, rendering & API logic
│   └── index.html        # Main landing page
├── run.ps1               # Automated compilation and execution script
└── verify_apis.py        # End-to-end API verification suite
```

---

## 🚀 Quick Start

### Prerequisites
- **Java Development Kit (JDK) 8 or higher**
- **PowerShell** (Windows)
- **Python 3.x** (for running API validation tests)

### 1. Build and Run the Server
Simply run the compilation and startup script in PowerShell:
```powershell
./run.ps1
```
This script will:
1. Clean the `bin/` target folder.
2. Compile all Java source files under `src/` to `bin/`.
3. Spin up the server on port `8080`.

### 2. Access the Portal
Open your web browser and navigate to:
```
http://localhost:8080
```

---

## 🔐 Default Credentials

To test the system immediately, you can log in using the following accounts:

| Role | Username | Password | Access |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `admin123` | Complete stats, system configuration, booking overview |
| **Receptionist** | `reception` | `reception123` | Check-in, Check-out, Full Bookings list |
| **Customer** | *(Register yours)* | *(Create password)* | Browse, search, make bookings, view own receipts |

---

## 🧪 Running Automated Tests

To ensure the API endpoints are functioning perfectly, run the automated integration tests:
```bash
python verify_apis.py
```
This script tests:
1. Customer registration.
2. Login and JWT-like token generation.
3. Access levels for Customer, Reception, and Admin roles.
4. Booking creation with valid details.
5. Filtered vs unfiltered booking visibility.
6. Room check-in and check-out workflows.
