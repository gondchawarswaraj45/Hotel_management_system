import urllib.request
import urllib.error
import json

BASE_URL = "http://localhost:8080/api"

def make_request(path, method="GET", body=None, token=None):
    url = f"{BASE_URL}{path}"
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    
    data = None
    if body:
        data = json.dumps(body).encode("utf-8")
        
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as response:
            res_body = response.read().decode("utf-8")
            return json.loads(res_body) if res_body else {}
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8")
        print(f"HTTP Error {e.code} for {method} {path}: {err_body}")
        raise e

def test_workflow():
    print("--- 1. Testing Customer Registration ---")
    reg_payload = {
        "email": "john.doe@gmail.com",
        "password": "johnpassword",
        "name": "John Doe",
        "phone": "9876543210"
    }
    try:
        res = make_request("/auth/register", "POST", reg_payload)
        print("Registration Success:", res)
    except Exception as e:
        print("Registration might have run before or failed:", str(e))

    print("\n--- 2. Testing Customer Login ---")
    login_payload = {
        "username": "john.doe@gmail.com",
        "password": "johnpassword"
    }
    login_res = make_request("/auth/login", "POST", login_payload)
    print("Login Success:", login_res)
    customer_token = login_res["token"]
    assert login_res["role"] == "CUSTOMER"
    assert login_res["phone"] == "9876543210"
    print("Verified role is CUSTOMER and phone matches.")

    print("\n--- 3. Testing Receptionist Login ---")
    reception_payload = {
        "username": "reception",
        "password": "reception123"
    }
    reception_res = make_request("/auth/login", "POST", reception_payload)
    print("Receptionist Login Success:", reception_res)
    reception_token = reception_res["token"]
    assert reception_res["role"] == "RECEPTION"

    print("\n--- 4. Testing Admin Login ---")
    admin_payload = {
        "username": "admin",
        "password": "admin123"
    }
    admin_res = make_request("/auth/login", "POST", admin_payload)
    print("Admin Login Success:", admin_res)
    admin_token = admin_res["token"]
    assert admin_res["role"] == "ADMIN"

    print("\n--- 5. Get Rooms ---")
    rooms = make_request("/rooms")
    print(f"Found {len(rooms)} rooms.")
    room_id = rooms[0]["id"]
    room_num = rooms[0]["number"]
    print(f"Using Room {room_num} (ID: {room_id}) for booking tests.")

    print("\n--- 6. Creating Booking as Customer ---")
    booking_payload = {
        "roomId": room_id,
        "guestName": "John Doe",
        "guestEmail": "john.doe@gmail.com",
        "guestPhone": "9876543210",
        "checkIn": "2026-08-10",
        "checkOut": "2026-08-12",
        "guests": 1,
        "specialRequests": "Feather pillows please",
        "promoCode": "WELCOME10"
    }
    booking_res = make_request("/bookings", "POST", booking_payload, token=customer_token)
    print("Booking Created:", booking_res)
    booking_id = booking_res["id"]
    print(f"Created Booking ID: {booking_id} with status {booking_res['status']}")
    assert booking_res["status"] == "CONFIRMED"

    print("\n--- 7. Fetching Bookings as Customer (Filtered) ---")
    customer_bookings = make_request("/bookings", "GET", token=customer_token)
    print(f"Customer John Doe retrieved {len(customer_bookings)} bookings.")
    # Check that it only returns John Doe's bookings
    for cb in customer_bookings:
        assert cb["guestEmail"] == "john.doe@gmail.com"
    print("Verified customer only sees their own bookings.")

    print("\n--- 8. Fetching Bookings as Receptionist (Unfiltered) ---")
    reception_bookings = make_request("/bookings", "GET", token=reception_token)
    print(f"Receptionist retrieved {len(reception_bookings)} bookings.")
    booking_found_in_reception = False
    for rb in reception_bookings:
        if rb["id"] == booking_id:
            booking_found_in_reception = True
            break
    assert booking_found_in_reception
    print("Verified receptionist can see John's booking.")

    print("\n--- 9. Processing Check-In (by Staff) ---")
    checkin_payload = {"bookingId": booking_id}
    checkin_res = make_request("/bookings/checkin", "POST", checkin_payload, token=reception_token)
    print("Check-In Success:", checkin_res)
    assert checkin_res["status"] == "CHECKED_IN"

    print("\n--- 10. Processing Check-Out (by Staff) ---")
    checkout_payload = {"bookingId": booking_id}
    checkout_res = make_request("/bookings/checkout", "POST", checkout_payload, token=reception_token)
    print("Check-Out Success:", checkout_res)
    assert checkout_res["status"] == "COMPLETED"

    print("\nALL API WORKFLOW TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    test_workflow()
