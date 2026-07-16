// Aurelia Resort SPA Client Application State
let roomsList = [];
let bookingsList = [];
let selectedRoom = null;

// Premium Custom Alert Override
window.alert = function(message) {
    const overlay = document.createElement('div');
    overlay.className = 'custom-alert-overlay';
    overlay.innerHTML = `
        <div class="custom-alert-box glass-card">
            <div class="custom-alert-header">
                <i class="fa-solid fa-circle-exclamation"></i>
                <h3>Aurelia Luxury Resort</h3>
            </div>
            <div class="custom-alert-body">
                <p>${message}</p>
            </div>
            <div class="custom-alert-actions">
                <button class="btn btn-accent btn-small" id="custom-alert-ok-btn">OK</button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    
    setTimeout(() => overlay.classList.add('active'), 10);

    const closeAlert = () => {
        overlay.classList.remove('active');
        setTimeout(() => {
            overlay.remove();
            const openModals = document.querySelectorAll('.modal-overlay:not(.hidden), .custom-alert-overlay');
            if (openModals.length === 0) {
                document.body.style.overflow = 'auto';
            }
        }, 300);
    };

    overlay.querySelector('#custom-alert-ok-btn').onclick = closeAlert;
    overlay.onclick = (e) => {
        if (e.target === overlay) closeAlert();
    };
};

// Session management
let sessionToken = localStorage.getItem('aurelia_session_token') || null;
let sessionRole = localStorage.getItem('aurelia_session_role') || null;
let sessionEmail = localStorage.getItem('aurelia_session_email') || null;
let sessionName = localStorage.getItem('aurelia_session_name') || null;

// DOM Load Entry
document.addEventListener('DOMContentLoaded', () => {
    initDefaultDates();
    fetchRooms();
    renderNavbar();
    
    // Redirect if session is active
    if (sessionToken) {
        if (sessionRole === 'CUSTOMER') {
            navigateTo('customer-dashboard-section');
        } else if (sessionRole === 'RECEPTION') {
            navigateTo('reception-dashboard-section');
        } else if (sessionRole === 'ADMIN') {
            navigateTo('admin-dashboard-section');
        }
    }
});

// Render dynamic navbar depending on user role
function renderNavbar() {
    const container = document.querySelector('.nav-links');
    if (!container) return;

    if (!sessionToken) {
        // Guest mode navbar
        container.innerHTML = `
            <a href="#home" class="nav-link active" onclick="navigateTo('home')"><i class="fa-solid fa-hotel"></i> Home</a>
            <a href="#rooms" class="nav-link" onclick="navigateTo('rooms-section')"><i class="fa-solid fa-bed"></i> Suites</a>
            <a href="#signin" class="nav-link btn-admin" onclick="navigateTo('auth-section')"><i class="fa-solid fa-right-to-bracket"></i> Sign In / Register</a>
        `;
    } else if (sessionRole === 'CUSTOMER') {
        // Customer mode navbar
        container.innerHTML = `
            <a href="#home" class="nav-link" onclick="navigateTo('home')"><i class="fa-solid fa-hotel"></i> Home</a>
            <a href="#rooms" class="nav-link" onclick="navigateTo('rooms-section')"><i class="fa-solid fa-bed"></i> Suites</a>
            <a href="#dashboard" class="nav-link active" onclick="navigateTo('customer-dashboard-section')"><i class="fa-solid fa-receipt"></i> My Reservations</a>
            <a href="#logout" class="nav-link btn-admin" onclick="handleLogout()"><i class="fa-solid fa-right-from-bracket"></i> Logout</a>
        `;
    } else if (sessionRole === 'RECEPTION') {
        // Receptionist mode navbar
        container.innerHTML = `
            <a href="#reception" class="nav-link active" onclick="navigateTo('reception-dashboard-section')"><i class="fa-solid fa-bell-concierge"></i> Reception Desk</a>
            <a href="#logout" class="nav-link btn-admin" onclick="handleLogout()"><i class="fa-solid fa-right-from-bracket"></i> Logout</a>
        `;
    } else if (sessionRole === 'ADMIN') {
        // Admin mode navbar
        container.innerHTML = `
            <a href="#admin" class="nav-link active" onclick="navigateTo('admin-dashboard-section')"><i class="fa-solid fa-gauge"></i> Admin Console</a>
            <a href="#logout" class="nav-link btn-admin" onclick="handleLogout()"><i class="fa-solid fa-right-from-bracket"></i> Logout</a>
        `;
    }
}

// Highlights navbar links depending on loaded section
function highlightNavLink(sectionId) {
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.classList.remove('active');
    });

    if (sectionId === 'home-section') {
        const link = document.querySelector('a[href="#home"]');
        if (link) link.classList.add('active');
    } else if (sectionId === 'rooms-section') {
        const link = document.querySelector('a[href="#rooms"]');
        if (link) link.classList.add('active');
    } else if (sectionId === 'auth-section') {
        const link = document.querySelector('a[href="#signin"]');
        if (link) link.classList.add('active');
    } else if (sectionId === 'customer-dashboard-section') {
        const link = document.querySelector('a[href="#dashboard"]');
        if (link) link.classList.add('active');
    } else if (sectionId === 'reception-dashboard-section') {
        const link = document.querySelector('a[href="#reception"]');
        if (link) link.classList.add('active');
    } else if (sectionId === 'admin-dashboard-section') {
        const link = document.querySelector('a[href="#admin"]');
        if (link) link.classList.add('active');
    }
}

// SPA Page Navigation
function navigateTo(sectionId) {
    if (sectionId === 'home') {
        sectionId = 'home-section';
    }
    if (sectionId === 'portal-section') {
        sectionId = 'customer-dashboard-section';
    }
    if (sectionId === 'admin-login-section') {
        sectionId = 'auth-section';
    }

    // Hide mobile navigation link block if active
    const nav = document.querySelector('.nav-links');
    if (nav) nav.classList.remove('mobile-active');

    // Remove active section class
    document.querySelectorAll('.spa-section').forEach(sec => {
        sec.classList.remove('active-section');
    });

    // Handle security re-routing for dashboards
    if (sectionId === 'customer-dashboard-section' && (!sessionToken || sessionRole !== 'CUSTOMER')) {
        sectionId = 'auth-section';
    } else if (sectionId === 'reception-dashboard-section' && (!sessionToken || sessionRole !== 'RECEPTION')) {
        sectionId = 'auth-section';
    } else if (sectionId === 'admin-dashboard-section' && (!sessionToken || sessionRole !== 'ADMIN')) {
        sectionId = 'auth-section';
    }

    // Show target section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active-section');
    }

    // Highlight navbar
    highlightNavLink(sectionId);

    // Initializers
    if (sectionId === 'rooms-section') {
        document.getElementById('home-section').classList.add('active-section');
        scrollToElement('rooms-section-anchor');
    } else if (sectionId === 'customer-dashboard-section') {
        loadCustomerDashboardData();
    } else if (sectionId === 'reception-dashboard-section') {
        loadReceptionDashboardData();
    } else if (sectionId === 'admin-dashboard-section') {
        loadAdminDashboardData();
    }

    // Scroll back to page top
    if (sectionId !== 'rooms-section') {
        window.scrollTo(0, 0);
    }
}

function scrollToElement(elementId) {
    const el = document.getElementById(elementId);
    if (el) {
        const offset = 80;
        const bodyRect = document.body.getBoundingClientRect().top;
        const elementRect = el.getBoundingClientRect().top;
        const elementPosition = elementRect - bodyRect;
        const offsetPosition = elementPosition - offset;

        window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
        });
    }
}

function initDefaultDates() {
    const today = new Date();
    const checkinInput = document.getElementById('search-checkin');
    const checkoutInput = document.getElementById('search-checkout');
    
    if (checkinInput && checkoutInput) {
        checkinInput.min = formatDate(today);
        checkinInput.value = formatDate(today);
        
        const tomorrow = new Date();
        tomorrow.setDate(today.getDate() + 1);
        checkoutInput.min = formatDate(tomorrow);
        checkoutInput.value = formatDate(tomorrow);
    }
}

function setMinCheckOutDate() {
    const checkinVal = document.getElementById('search-checkin').value;
    const checkoutInput = document.getElementById('search-checkout');
    if (checkinVal) {
        const checkinDate = new Date(checkinVal);
        checkinDate.setDate(checkinDate.getDate() + 1);
        checkoutInput.min = formatDate(checkinDate);
        
        // If current checkout is before checkin, advance it
        if (new Date(checkoutInput.value) <= new Date(checkinVal)) {
            checkoutInput.value = formatDate(checkinDate);
        }
    }
}

function setCheckoutMinLimit() {
    const checkinVal = document.getElementById('book-checkin').value;
    const checkoutInput = document.getElementById('book-checkout');
    if (checkinVal) {
        const checkinDate = new Date(checkinVal);
        checkinDate.setDate(checkinDate.getDate() + 1);
        checkoutInput.min = formatDate(checkinDate);
        if (new Date(checkoutInput.value) <= new Date(checkinVal)) {
            checkoutInput.value = formatDate(checkinDate);
        }
    }
}

function formatDate(date) {
    const d = new Date(date);
    let month = '' + (d.getMonth() + 1);
    let day = '' + d.getDate();
    const year = d.getFullYear();

    if (month.length < 2) month = '0' + month;
    if (day.length < 2) day = '0' + day;

    return [year, month, day].join('-');
}

// Mobile navigation toggle
function toggleMobileNav() {
    const nav = document.querySelector('.nav-links');
    if (nav) nav.classList.toggle('mobile-active');
}

// ----------------------------------------------------
// API REQUEST HELPERS
// ----------------------------------------------------
const API_BASE = '/api';

async function apiRequest(endpoint, method = 'GET', body = null, headers = {}) {
    const url = `${API_BASE}${endpoint}`;
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...headers
        }
    };
    if (sessionToken) {
        options.headers['Authorization'] = `Bearer ${sessionToken}`;
    }
    if (body) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);
    const text = await response.text();
    
    let data;
    try {
        data = text ? JSON.parse(text) : {};
    } catch (e) {
        data = { message: text };
    }

    if (!response.ok) {
        throw new Error(data.error || data.message || 'API request failed.');
    }
    return data;
}

// ----------------------------------------------------
// FRONTEND ROOM LOAD & AVAILABILITY SEARCH
// ----------------------------------------------------
async function fetchRooms() {
    const grid = document.getElementById('rooms-grid');
    try {
        const rooms = await apiRequest('/rooms');
        roomsList = rooms;
        renderRooms(rooms);
    } catch (e) {
        grid.innerHTML = `<div class="form-error"><i class="fa-solid fa-circle-exclamation"></i> Error loading suites: ${e.message}</div>`;
    }
}

async function handleSearch(event) {
    event.preventDefault();
    const checkIn = document.getElementById('search-checkin').value;
    const checkOut = document.getElementById('search-checkout').value;
    const guests = document.getElementById('search-guests').value;
    const roomType = document.getElementById('search-type').value;

    const grid = document.getElementById('rooms-grid');
    grid.innerHTML = `<div class="loading-spinner"><i class="fa-solid fa-circle-notch fa-spin"></i> Checking availability...</div>`;

    let endpoint = `/rooms?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`;
    if (roomType) {
        endpoint += `&roomType=${roomType}`;
    }

    try {
        const availableRooms = await apiRequest(endpoint);
        renderRooms(availableRooms, true, { checkIn, checkOut, guests });
        scrollToElement('rooms-section-anchor');
    } catch (e) {
        grid.innerHTML = `<div class="form-error"><i class="fa-solid fa-circle-exclamation"></i> Search failed: ${e.message}</div>`;
    }
}

function renderRooms(rooms, isSearch = false, searchParams = null) {
    const grid = document.getElementById('rooms-grid');
    grid.innerHTML = '';

    if (rooms.length === 0) {
        grid.innerHTML = `<div class="loading-spinner"><i class="fa-solid fa-bed"></i> No suites match your search. Try different dates or room configurations.</div>`;
        return;
    }

    rooms.forEach(room => {
        const card = document.createElement('div');
        card.className = 'room-card glass-card';
        
        const gradClass = room.imageUrl || 'room-default-gradient';
        
        let iconHtml = '<i class="fa-solid fa-bed"></i>';
        if (room.type === 'SINGLE') iconHtml = '<i class="fa-solid fa-user"></i>';
        else if (room.type === 'DOUBLE') iconHtml = '<i class="fa-solid fa-user-group"></i>';
        else if (room.type === 'DELUXE') iconHtml = '<i class="fa-solid fa-hotel"></i>';
        else if (room.type === 'SUITE') iconHtml = '<i class="fa-solid fa-crown"></i>';

        let actionBtn;
        if (room.outOfService) {
            actionBtn = `<div class="maintenance-badge"><i class="fa-solid fa-toolbox"></i> In Maintenance</div>`;
        } else {
            actionBtn = `<button class="btn btn-primary btn-full" onclick="openRoomDetailModal('${room.id}', ${isSearch ? JSON.stringify(searchParams) : 'null'})">
                            Book Suite <i class="fa-solid fa-chevron-right"></i>
                        </button>`;
        }

        card.innerHTML = `
            <div class="room-card-image ${gradClass}">
                ${iconHtml}
                <div class="room-price-tag"><span>$${room.pricePerNight}</span> / night</div>
            </div>
            <div class="room-card-body">
                <div class="room-card-header">
                    <h3>Room ${room.number}</h3>
                    <span class="room-card-type-badge">${room.type}</span>
                </div>
                <p class="room-card-desc">${room.description}</p>
                <div class="room-card-features">
                    <span><i class="fa-solid fa-users"></i> Capacity: ${room.capacity}</span>
                    <span><i class="fa-solid fa-circle-check"></i> WiFi, AC, TV</span>
                </div>
                <div class="room-card-actions">
                    ${actionBtn}
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

// ----------------------------------------------------
// SUITE DETAIL MODAL & CHECKOUT HANDLERS
// ----------------------------------------------------
function openRoomDetailModal(roomId, searchParams = null) {
    if (!sessionToken) {
        alert("Please sign in or create an account to book a suite at Aurelia.");
        navigateTo('auth-section');
        return;
    }

    const room = roomsList.find(r => r.id === roomId);
    if (!room) return;
    selectedRoom = room;

    // Populate modal contents
    document.getElementById('modal-room-type').innerText = room.type + ' SUITE';
    document.getElementById('modal-room-title').innerText = `Suite ${room.number}`;
    document.getElementById('modal-room-desc').innerText = room.description;
    document.getElementById('modal-room-capacity').innerText = `${room.capacity} Guest(s)`;
    document.getElementById('modal-room-price').innerText = `$${room.pricePerNight.toFixed(2)}`;

    // Gallery gradient
    const gallery = document.getElementById('modal-room-gallery');
    gallery.className = `detail-gallery ${room.imageUrl || 'room-default-gradient'}`;
    let iconHtml = '<i class="fa-solid fa-bed"></i>';
    if (room.type === 'SUITE') iconHtml = '<i class="fa-solid fa-crown"></i>';
    else if (room.type === 'DELUXE') iconHtml = '<i class="fa-solid fa-star"></i>';
    gallery.innerHTML = iconHtml;

    // Amenities rendering
    const amenitiesContainer = document.getElementById('modal-room-amenities');
    amenitiesContainer.innerHTML = '';
    room.amenities.forEach(am => {
        let amIcon = 'fa-circle-check';
        if (am.toLowerCase().includes('wifi') || am.toLowerCase().includes('wi-fi')) amIcon = 'fa-wifi';
        else if (am.toLowerCase().includes('ac') || am.toLowerCase().includes('air')) amIcon = 'fa-wind';
        else if (am.toLowerCase().includes('tv') || am.toLowerCase().includes('television')) amIcon = 'fa-tv';
        else if (am.toLowerCase().includes('butler') || am.toLowerCase().includes('service')) amIcon = 'fa-bell-concierge';
        else if (am.toLowerCase().includes('bar') || am.toLowerCase().includes('coffee')) amIcon = 'fa-mug-hot';
        else if (am.toLowerCase().includes('bath') || am.toLowerCase().includes('jacuzzi')) amIcon = 'fa-bath';
        else if (am.toLowerCase().includes('balcony') || am.toLowerCase().includes('view')) amIcon = 'fa-mountain-sun';

        amenitiesContainer.innerHTML += `
            <span class="amenity-badge"><i class="fa-solid ${amIcon}"></i> ${am}</span>
        `;
    });

    // Populate dates and guests limits
    const checkinInput = document.getElementById('book-checkin');
    const checkoutInput = document.getElementById('book-checkout');
    const guestsInput = document.getElementById('book-guests');

    checkinInput.min = formatDate(new Date());
    guestsInput.max = room.capacity;

    if (searchParams) {
        checkinInput.value = searchParams.checkIn;
        checkoutInput.value = searchParams.checkOut;
        guestsInput.value = searchParams.guests;
    } else {
        // Defaults
        const today = new Date();
        checkinInput.value = formatDate(today);
        const tomorrow = new Date();
        tomorrow.setDate(today.getDate() + 1);
        checkoutInput.value = formatDate(tomorrow);
        guestsInput.value = 1;
    }
    setCheckoutMinLimit();

    // Pre-populate details from session if customer
    if (sessionRole === 'CUSTOMER') {
        document.getElementById('book-name').value = sessionName || '';
        document.getElementById('book-email').value = sessionEmail || '';
        const sessionPhone = localStorage.getItem('aurelia_session_phone') || '';
        document.getElementById('book-phone').value = sessionPhone || '';
    } else {
        document.getElementById('book-name').value = '';
        document.getElementById('book-email').value = '';
        document.getElementById('book-phone').value = '';
    }

    // Trigger price preview calculation
    updateLivePriceBreakdown();

    // Show modal
    document.getElementById('room-detail-modal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeRoomDetailModal() {
    document.getElementById('room-detail-modal').classList.add('hidden');
    document.body.style.overflow = 'auto';
    document.getElementById('checkout-error').classList.add('hidden');
    // Clear forms
    document.getElementById('book-name').value = '';
    document.getElementById('book-email').value = '';
    document.getElementById('book-phone').value = '';
    document.getElementById('book-requests').value = '';
    document.getElementById('book-promocode').value = '';
}

async function updateLivePriceBreakdown() {
    if (!selectedRoom) return;

    const checkIn = document.getElementById('book-checkin').value;
    const checkOut = document.getElementById('book-checkout').value;
    const promoCode = document.getElementById('book-promocode').value;

    if (!checkIn || !checkOut || new Date(checkOut) <= new Date(checkIn)) {
        // Reset preview display
        document.getElementById('inv-base-rate').innerText = `$${selectedRoom.pricePerNight.toFixed(2)}`;
        document.getElementById('inv-nights').innerText = `0 Nights`;
        document.getElementById('inv-weekend-row').classList.add('hidden-row');
        document.getElementById('inv-peak-row').classList.add('hidden-row');
        document.getElementById('inv-discount-row').classList.add('hidden-row');
        document.getElementById('inv-total-price').innerText = `$0.00`;
        return;
    }

    try {
        const pb = await apiRequest('/bookings/price', 'POST', {
            roomId: selectedRoom.id,
            checkIn,
            checkOut,
            promoCode
        });

        // Update fields
        document.getElementById('inv-base-rate').innerText = `$${pb.baseRate.toFixed(2)}`;
        document.getElementById('inv-nights').innerText = `${pb.nights} Night(s)`;
        
        // Weekend premium
        const weekendRow = document.getElementById('inv-weekend-row');
        if (pb.weekendNights > 0) {
            weekendRow.classList.remove('hidden-row');
            const surcharge = (pb.baseRate * 0.15) * pb.weekendNights;
            document.getElementById('inv-weekend-charge').innerText = `+$${surcharge.toFixed(2)} (${pb.weekendNights} night(s))`;
        } else {
            weekendRow.classList.add('hidden-row');
        }

        // Peak premium
        const peakRow = document.getElementById('inv-peak-row');
        if (pb.peakNights > 0) {
            peakRow.classList.remove('hidden-row');
            const surcharge = (pb.baseRate * 0.20) * pb.peakNights;
            document.getElementById('inv-peak-charge').innerText = `+$${surcharge.toFixed(2)} (${pb.peakNights} night(s))`;
        } else {
            peakRow.classList.add('hidden-row');
        }

        // Discount
        const discountRow = document.getElementById('inv-discount-row');
        if (pb.discount > 0) {
            discountRow.classList.remove('hidden-row');
            document.getElementById('inv-discount').innerText = `-$${pb.discount.toFixed(2)}`;
        } else {
            discountRow.classList.add('hidden-row');
        }

        // Total
        document.getElementById('inv-total-price').innerText = `$${pb.total.toFixed(2)}`;

    } catch (e) {
        console.error("Error calculating price: " + e.message);
    }
}

async function handleFinalCheckout(event) {
    event.preventDefault();
    const errorBox = document.getElementById('checkout-error');
    errorBox.classList.add('hidden');

    if (!selectedRoom) return;

    const payload = {
        roomId: selectedRoom.id,
        guestName: document.getElementById('book-name').value.trim(),
        guestEmail: document.getElementById('book-email').value.trim(),
        guestPhone: document.getElementById('book-phone').value.trim(),
        checkIn: document.getElementById('book-checkin').value,
        checkOut: document.getElementById('book-checkout').value,
        guests: document.getElementById('book-guests').value,
        specialRequests: document.getElementById('book-requests').value.trim(),
        promoCode: document.getElementById('book-promocode').value.trim()
    };

    // Client side check
    if (parseInt(payload.guests) > selectedRoom.capacity) {
        errorBox.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> Guests count exceeds suite capacity of ${selectedRoom.capacity}.`;
        errorBox.classList.remove('hidden');
        return;
    }

    try {
        const booking = await apiRequest('/bookings', 'POST', payload);
        
        // Success: close booking modal and open Invoice modal
        closeRoomDetailModal();
        openInvoiceModal(booking, selectedRoom);
        
        // Refresh listings in case dates overlap now
        fetchRooms();
    } catch (e) {
        errorBox.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${e.message}`;
        errorBox.classList.remove('hidden');
    }
}

// ----------------------------------------------------
// BOOKING CONFIRMATION INVOICE RECEIPT
// ----------------------------------------------------
async function openInvoiceModal(booking, room = null) {
    if (!room) {
        // Fetch room info if missing
        room = roomsList.find(r => r.id === booking.roomId);
    }

    // Populate elements
    document.getElementById('inv-display-id').innerText = booking.id;
    
    const createdDate = booking.createdAt ? booking.createdAt.substring(0, 10) : formatDate(new Date());
    document.getElementById('inv-display-created').innerText = createdDate;

    document.getElementById('inv-display-name').innerText = booking.guestName;
    document.getElementById('inv-display-email').innerText = booking.guestEmail;
    document.getElementById('inv-display-phone').innerText = booking.guestPhone;

    const roomTitle = room ? `Room ${room.number} - ${room.type} Suite` : `Room ${booking.roomId}`;
    document.getElementById('inv-display-room').innerText = roomTitle;
    document.getElementById('inv-display-checkin').innerText = booking.checkIn;
    document.getElementById('inv-display-checkout').innerText = booking.checkOut;
    
    // Find nights
    const nights = Math.round((new Date(booking.checkOut) - new Date(booking.checkIn)) / (1000 * 60 * 60 * 24));
    document.getElementById('inv-bill-nights').innerText = `${nights} Night(s)`;

    // Calculate rates dynamically for the final bill sheet (matches server backend logic)
    const baseRate = room ? room.pricePerNight : (booking.totalAmount / nights); // fallback estimation
    document.getElementById('inv-bill-base').innerText = `$${baseRate.toFixed(2)} / night`;

    // Fetch exact price detail structure
    try {
        const pb = await apiRequest('/bookings/price', 'POST', {
            roomId: booking.roomId,
            checkIn: booking.checkIn,
            checkOut: booking.checkout || booking.checkOut,
            promoCode: booking.specialRequests.includes("Promo Code Applied:") ? "Applied" : "" // approximate mapping
        });

        // Set invoice specifics
        toggleRow('inv-bill-weekend-row', pb.weekendNights > 0);
        if (pb.weekendNights > 0) {
            const wkAmount = (pb.baseRate * 0.15) * pb.weekendNights;
            document.getElementById('inv-bill-weekend').innerText = `+$${wkAmount.toFixed(2)} (${pb.weekendNights} night(s))`;
        }

        toggleRow('inv-bill-peak-row', pb.peakNights > 0);
        if (pb.peakNights > 0) {
            const pkAmount = (pb.baseRate * 0.20) * pb.peakNights;
            document.getElementById('inv-bill-peak').innerText = `+$${pkAmount.toFixed(2)} (${pb.peakNights} night(s))`;
        }

        toggleRow('inv-bill-discount-row', pb.discount > 0);
        if (pb.discount > 0) {
            document.getElementById('inv-bill-discount').innerText = `-$${pb.discount.toFixed(2)}`;
        }
    } catch(e) {
        // Fallback layout if API query fails (shows flat breakdown)
        toggleRow('inv-bill-weekend-row', false);
        toggleRow('inv-bill-peak-row', false);
        toggleRow('inv-bill-discount-row', false);
    }

    document.getElementById('inv-bill-total').innerText = `$${booking.totalAmount.toFixed(2)}`;

    // Special Requests
    const reqBox = document.getElementById('inv-display-req-box');
    const reqText = document.getElementById('inv-display-requests');
    if (booking.specialRequests && booking.specialRequests.trim().length > 0) {
        reqBox.classList.remove('hidden-row');
        reqText.innerText = booking.specialRequests;
    } else {
        reqBox.classList.add('hidden-row');
    }

    // Open confirmation invoice
    document.getElementById('invoice-modal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function toggleRow(rowId, show) {
    const el = document.getElementById(rowId);
    if (el) {
        if (show) {
            el.classList.remove('hidden-row');
            el.classList.add('visible-row');
        } else {
            el.classList.add('hidden-row');
            el.classList.remove('visible-row');
        }
    }
}

function closeInvoiceModal() {
    document.getElementById('invoice-modal').classList.add('hidden');
    document.body.style.overflow = 'auto';
}

function printInvoice() {
    window.print();
}

// ----------------------------------------------------
// GUEST RESERVATION PORTAL (RETRIEVAL & CANCEL)
// ----------------------------------------------------
async function handlePortalSearch(event) {
    event.preventDefault();
    const email = document.getElementById('portal-email').value.trim();
    const bookingId = document.getElementById('portal-booking-id').value.trim();
    const resultCard = document.getElementById('portal-result-card');

    resultCard.classList.add('hidden');

    try {
        const booking = await apiRequest(`/bookings?email=${email}&bookingId=${bookingId}`);
        renderPortalResult(booking);
    } catch (e) {
        alert("Retrieve Failed: " + e.message);
    }
}

function renderPortalResult(booking) {
    const resultCard = document.getElementById('portal-result-card');
    
    // Status badges
    const statusBadge = document.getElementById('portal-res-status');
    statusBadge.innerText = booking.status;
    statusBadge.className = 'booking-badge ' + (booking.status === 'CONFIRMED' ? 'active-badge' : 'cancelled-badge');

    document.getElementById('portal-res-id').innerText = `Booking ID: ${booking.id}`;
    document.getElementById('portal-res-guest-name').innerText = booking.guestName;
    document.getElementById('portal-res-guest-contact').innerText = `${booking.guestEmail} | ${booking.guestPhone}`;
    document.getElementById('portal-res-dates').innerHTML = `Check-in: <strong>${booking.checkIn}</strong><br>Check-out: <strong>${booking.checkOut}</strong>`;
    
    // Calculate nights
    const nights = Math.round((new Date(booking.checkOut) - new Date(booking.checkIn)) / (1000 * 60 * 60 * 24));
    document.getElementById('portal-res-duration').innerText = `${nights} Night(s)`;

    // Find room number
    const room = roomsList.find(r => r.id === booking.roomId);
    const roomNameStr = room ? `Room ${room.number} - ${room.type} Suite` : `Suite ID: ${booking.roomId}`;
    document.getElementById('portal-res-room').innerText = roomNameStr;

    // Requests
    document.getElementById('portal-res-requests').innerText = booking.specialRequests || 'None';

    // Total Paid
    document.getElementById('portal-res-total').innerText = `$${booking.totalAmount.toFixed(2)}`;

    // Cancel Button visibility
    const cancelBtn = document.getElementById('cancel-booking-btn');
    const refundRow = document.getElementById('portal-refund-row');
    const cancelPolicyAlert = document.getElementById('cancellation-policy-alert');

    if (booking.status === 'CANCELLED') {
        cancelBtn.classList.add('hidden');
        refundRow.classList.remove('hidden');
        document.getElementById('portal-res-refund').innerText = `$${booking.refundAmount.toFixed(2)}`;
        cancelPolicyAlert.classList.add('hidden');
    } else {
        cancelBtn.classList.remove('hidden');
        refundRow.classList.add('hidden');
        cancelPolicyAlert.classList.remove('hidden');
    }

    resultCard.classList.remove('hidden');
    // Save details to the cancel button dataset
    cancelBtn.dataset.bookingId = booking.id;
}

function printPortalInvoice() {
    const bookingIdText = document.getElementById('portal-res-id').innerText;
    const bookingId = bookingIdText.replace('Booking ID: ', '');
    // Look up local bookings list if we have it or construct from rendered details
    // It is safer to re-trigger opening standard invoice modal!
    const email = document.getElementById('portal-email').value;
    
    apiRequest(`/bookings?email=${email}&bookingId=${bookingId}`)
        .then(booking => {
            openInvoiceModal(booking);
        })
        .catch(e => {
            alert("Error loading invoice print sheet: " + e.message);
        });
}

async function triggerCancellation() {
    const cancelBtn = document.getElementById('cancel-booking-btn');
    const bookingId = cancelBtn.dataset.bookingId;
    if (!bookingId) return;

    if (!confirm("Are you sure you want to cancel your reservation? Refund conditions will apply based on check-in arrival time.")) {
        return;
    }

    try {
        const cancelledBooking = await apiRequest('/bookings/cancel', 'POST', { bookingId });
        alert(`Reservation cancelled successfully.\nRefund Issued: $${cancelledBooking.refundAmount.toFixed(2)}`);
        
        // Refresh portal view
        renderPortalResult(cancelledBooking);
        
        // Refresh rooms in case room is now released
        fetchRooms();
    } catch (e) {
        alert("Cancellation Failed: " + e.message);
    }
}

// ----------------------------------------------------
// AUTHENTICATION FLOW (LOGIN, SIGNUP, LOGOUT)
// ----------------------------------------------------
function switchAuthTab(tab) {
    const tabLogin = document.getElementById('tab-login');
    const tabSignup = document.getElementById('tab-signup');
    const loginWrapper = document.getElementById('login-form-wrapper');
    const signupWrapper = document.getElementById('signup-form-wrapper');

    if (tab === 'login') {
        tabLogin.classList.add('active-tab');
        tabSignup.classList.remove('active-tab');
        loginWrapper.classList.remove('hidden');
        signupWrapper.classList.add('hidden');
    } else {
        tabLogin.classList.remove('active-tab');
        tabSignup.classList.add('active-tab');
        loginWrapper.classList.add('hidden');
        signupWrapper.classList.remove('hidden');
    }
}

async function handleUserLogin(event) {
    event.preventDefault();
    const usernameInput = document.getElementById('login-username').value.trim();
    const passwordInput = document.getElementById('login-password').value.trim();
    const errorBox = document.getElementById('auth-login-error');

    errorBox.classList.add('hidden');

    try {
        const data = await apiRequest('/auth/login', 'POST', { username: usernameInput, password: passwordInput });
        
        // Save session details
        sessionToken = data.token;
        sessionRole = data.role;
        sessionEmail = data.email;
        sessionName = data.name;

        localStorage.setItem('aurelia_session_token', sessionToken);
        localStorage.setItem('aurelia_session_role', sessionRole);
        localStorage.setItem('aurelia_session_email', sessionEmail);
        localStorage.setItem('aurelia_session_name', sessionName);
        localStorage.setItem('aurelia_session_phone', data.phone || '-');

        // Update nav bar links
        renderNavbar();

        // Redirect based on role
        if (sessionRole === 'CUSTOMER') {
            navigateTo('customer-dashboard-section');
        } else if (sessionRole === 'RECEPTION') {
            navigateTo('reception-dashboard-section');
        } else if (sessionRole === 'ADMIN') {
            navigateTo('admin-dashboard-section');
        }
        
        // Reset inputs
        document.getElementById('login-username').value = '';
        document.getElementById('login-password').value = '';

    } catch (e) {
        errorBox.innerText = e.message;
        errorBox.classList.remove('hidden');
    }
}

async function handleUserSignup(event) {
    event.preventDefault();
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const phone = document.getElementById('signup-phone').value.trim();
    const password = document.getElementById('signup-password').value.trim();

    const errorBox = document.getElementById('auth-signup-error');
    const successBox = document.getElementById('auth-signup-success');

    errorBox.classList.add('hidden');
    successBox.classList.add('hidden');

    if (password.length < 6) {
        errorBox.innerText = "Password must be at least 6 characters long.";
        errorBox.classList.remove('hidden');
        return;
    }

    try {
        await apiRequest('/auth/register', 'POST', { email, password, name, phone });
        successBox.classList.remove('hidden');
        
        // Reset signup inputs
        document.getElementById('signup-name').value = '';
        document.getElementById('signup-email').value = '';
        document.getElementById('signup-phone').value = '';
        document.getElementById('signup-password').value = '';
        
        // Redirect to signin tab after 1.5 seconds
        setTimeout(() => {
            switchAuthTab('login');
            successBox.classList.add('hidden');
        }, 1500);

    } catch (e) {
        errorBox.innerText = e.message;
        errorBox.classList.remove('hidden');
    }
}

function handleLogout() {
    sessionToken = null;
    sessionRole = null;
    sessionEmail = null;
    sessionName = null;

    localStorage.removeItem('aurelia_session_token');
    localStorage.removeItem('aurelia_session_role');
    localStorage.removeItem('aurelia_session_email');
    localStorage.removeItem('aurelia_session_name');
    localStorage.removeItem('aurelia_session_phone');

    renderNavbar();
    navigateTo('home');
}

function handleAdminLogout() {
    handleLogout();
}
// ----------------------------------------------------
// CUSTOMER DASHBOARD WORKFLOWS
// ----------------------------------------------------
async function loadCustomerDashboardData() {
    document.getElementById('customer-welcome').innerText = `Welcome back, ${sessionName || 'Guest'}`;
    document.getElementById('cust-profile-email').innerText = sessionEmail || '-';
    
    const phone = localStorage.getItem('aurelia_session_phone') || '-';
    document.getElementById('cust-profile-phone').innerText = phone;

    const listContainer = document.getElementById('customer-bookings-list');
    listContainer.innerHTML = `<div class="loading-spinner"><i class="fa-solid fa-circle-notch fa-spin"></i> Loading your reservations...</div>`;

    try {
        const bookings = await apiRequest('/bookings');
        renderCustomerBookings(bookings);
    } catch(e) {
        listContainer.innerHTML = `<div class="form-error"><i class="fa-solid fa-circle-exclamation"></i> Failed to load reservations: ${e.message}</div>`;
    }
}

function renderCustomerBookings(bookings) {
    const listContainer = document.getElementById('customer-bookings-list');
    listContainer.innerHTML = '';

    if (bookings.length === 0) {
        listContainer.innerHTML = `
            <div style="text-align:center; padding: 40px 0; color:var(--text-muted);">
                <i class="fa-solid fa-calendar-xmark" style="font-size:32px; margin-bottom:12px;"></i>
                <p>You do not have any active reservations. Head to the Suites directory to book your stay!</p>
            </div>
        `;
        return;
    }

    bookings.forEach(b => {
        const card = document.createElement('div');
        card.className = 'customer-booking-card';
        
        // Find room details from local rooms list
        const room = roomsList.find(r => r.id === b.roomId);
        const roomNameStr = room ? `Room ${room.number} - ${room.type} Suite` : `Room Suite: ${b.roomId}`;
        
        // Status Badge color
        let badgeClass = 'active-badge';
        if (b.status === 'CANCELLED') badgeClass = 'cancelled-badge';
        else if (b.status === 'CHECKED_IN') badgeClass = 'checked-in-badge';
        else if (b.status === 'COMPLETED') badgeClass = 'completed-badge';

        // Cancellation action
        let cancelBtn = '';
        if (b.status === 'CONFIRMED') {
            cancelBtn = `<button class="btn btn-danger btn-small" onclick="customerCancelBooking('${b.id}')"><i class="fa-solid fa-ban"></i> Cancel Stay</button>`;
        }

        card.innerHTML = `
            <div class="customer-booking-card-info">
                <h4>${roomNameStr}</h4>
                <p><i class="fa-solid fa-calendar-days" style="color:var(--gold);"></i> <strong>Check-in</strong>: ${b.checkIn} | <strong>Check-out</strong>: ${b.checkOut}</p>
                <p><i class="fa-solid fa-file-invoice-dollar" style="color:var(--gold);"></i> <strong>Total Amount Paid</strong>: $${b.totalAmount.toFixed(2)}</p>
                <p><i class="fa-solid fa-circle-info" style="color:var(--gold);"></i> <strong>Status</strong>: <span class="booking-badge ${badgeClass}">${b.status}</span></p>
                ${b.status === 'CANCELLED' ? `<p style="color:#ef4444;"><i class="fa-solid fa-rotate-left"></i> <strong>Refund Processed</strong>: $${b.refundAmount.toFixed(2)}</p>` : ''}
            </div>
            <div class="customer-booking-card-actions">
                <button class="btn btn-secondary btn-small" onclick="openInvoiceModalById('${b.id}')"><i class="fa-solid fa-receipt"></i> Print Receipt</button>
                ${cancelBtn}
            </div>
        `;
        listContainer.appendChild(card);
    });
}

async function openInvoiceModalById(bookingId) {
    try {
        const bookings = await apiRequest('/bookings');
        const booking = bookings.find(b => b.id === bookingId);
        if (booking) {
            openInvoiceModal(booking);
        }
    } catch(e) {
        alert("Error loading invoice: " + e.message);
    }
}

async function customerCancelBooking(bookingId) {
    if (!confirm("Are you sure you want to cancel this reservation? Lead time policy governs refund percentages.")) {
        return;
    }

    try {
        const res = await apiRequest('/bookings/cancel', 'POST', { bookingId });
        alert(`Cancellation successful. Refund Issued: $${res.refundAmount.toFixed(2)}`);
        loadCustomerDashboardData();
    } catch (e) {
        alert("Cancellation failed: " + e.message);
    }
}

// ----------------------------------------------------
// RECEPTION DASHBOARD WORKFLOWS
// ----------------------------------------------------
async function loadReceptionDashboardData() {
    try {
        const rooms = await apiRequest('/rooms');
        roomsList = rooms;

        const bookings = await apiRequest('/bookings');
        bookingsList = bookings;

        calculateReceptionMetrics();
        renderReceptionBookings(bookings);
        renderReceptionRoomGrid(rooms);
    } catch (e) {
        alert("Failed to load reception logs: " + e.message);
        handleLogout();
    }
}

function calculateReceptionMetrics() {
    const todayStr = formatDate(new Date());

    // Occupied rooms today (status is CHECKED_IN)
    const occupied = bookingsList.filter(b => b.status === 'CHECKED_IN').length;

    // Expected check-ins today (checkIn date == today, status is CONFIRMED)
    const arrivals = bookingsList.filter(b => b.checkIn === todayStr && b.status === 'CONFIRMED').length;

    // Expected check-outs today (checkOut date == today, status is CHECKED_IN)
    const departures = bookingsList.filter(b => b.checkOut === todayStr && b.status === 'CHECKED_IN').length;

    document.getElementById('reception-stat-occupied').innerText = occupied;
    document.getElementById('reception-stat-arrivals').innerText = arrivals;
    document.getElementById('reception-stat-departures').innerText = departures;
}

function renderReceptionBookings(bookings) {
    const tbody = document.querySelector('#reception-bookings-table tbody');
    tbody.innerHTML = '';

    if (bookings.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);">No reservation logs found.</td></tr>`;
        return;
    }

    bookings.forEach(b => {
        const tr = document.createElement('tr');
        
        const room = roomsList.find(r => r.id === b.roomId);
        const roomStr = room ? `Room ${room.number} (${room.type})` : `Suite: ${b.roomId}`;

        let statusClass = 'active-badge';
        if (b.status === 'CANCELLED') statusClass = 'cancelled-badge';
        else if (b.status === 'CHECKED_IN') statusClass = 'checked-in-badge';
        else if (b.status === 'COMPLETED') statusClass = 'completed-badge';

        // Actions
        let actionButtons = `<button class="btn btn-secondary btn-small" onclick="openInvoiceModalById('${b.id}')"><i class="fa-solid fa-receipt"></i> Bill</button>`;
        
        if (b.status === 'CONFIRMED') {
            actionButtons += ` <button class="btn btn-primary btn-small" onclick="processCheckIn('${b.id}')"><i class="fa-solid fa-arrow-right-to-bracket"></i> Check In</button>`;
        } else if (b.status === 'CHECKED_IN') {
            actionButtons += ` <button class="btn btn-danger btn-small" onclick="processCheckOut('${b.id}')"><i class="fa-solid fa-arrow-right-from-bracket"></i> Check Out</button>`;
        }

        tr.innerHTML = `
            <td style="font-family:monospace;font-weight:600;">${b.id}</td>
            <td>
                <strong>${b.guestName}</strong><br>
                <span style="font-size:11px;color:var(--text-muted);">${b.guestEmail} | ${b.guestPhone}</span>
            </td>
            <td>${roomStr}</td>
            <td>
                <span style="font-size:11px;">In: ${b.checkIn}</span><br>
                <span style="font-size:11px;">Out: ${b.checkOut}</span>
            </td>
            <td style="font-weight:600;">$${b.totalAmount.toFixed(2)}</td>
            <td><span class="booking-badge ${statusClass}">${b.status}</span></td>
            <td>
                <div style="display:flex;gap:6px;">
                    ${actionButtons}
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderReceptionRoomGrid(rooms) {
    const grid = document.getElementById('reception-rooms-grid');
    grid.innerHTML = '';

    rooms.forEach(room => {
        const tile = document.createElement('div');
        
        // Find if room is occupied right now (checked in)
        const isOccupied = bookingsList.some(b => b.roomId === room.id && b.status === 'CHECKED_IN');
        
        let statusClass = 'available';
        let statusLabel = 'Available';
        let iconHtml = '<i class="fa-solid fa-circle-check"></i>';

        if (room.outOfService) {
            statusClass = 'maintenance';
            statusLabel = 'Maintenance';
            iconHtml = '<i class="fa-solid fa-toolbox"></i>';
        } else if (isOccupied) {
            statusClass = 'occupied';
            statusLabel = 'Occupied';
            iconHtml = '<i class="fa-solid fa-bed"></i>';
        }

        tile.className = `reception-room-tile ${statusClass}`;
        tile.onclick = () => toggleReceptionRoomMaintenance(room.id);
        
        tile.innerHTML = `
            ${iconHtml}
            <h4>Room ${room.number}</h4>
            <p>${room.type}</p>
            <span class="tile-status">${statusLabel}</span>
        `;
        grid.appendChild(tile);
    });
}

async function toggleReceptionRoomMaintenance(roomId) {
    const room = roomsList.find(r => r.id === roomId);
    if (!room) return;

    if (!confirm(`Toggle service/housekeeping status of Room ${room.number}?`)) {
        return;
    }

    const payload = {
        id: room.id,
        number: room.number,
        type: room.type,
        pricePerNight: room.pricePerNight,
        capacity: room.capacity,
        description: room.description,
        amenities: room.amenities.join(','),
        imageUrl: room.imageUrl,
        outOfService: !room.outOfService
    };

    try {
        await apiRequest('/rooms', 'POST', payload);
        loadReceptionDashboardData();
        fetchRooms();
    } catch(e) {
        alert("Operation Failed: " + e.message);
    }
}

async function processCheckIn(bookingId) {
    try {
        await apiRequest('/bookings/checkin', 'POST', { bookingId });
        alert(`Guest successfully checked into room.`);
        loadReceptionDashboardData();
    } catch (e) {
        alert("Check in failed: " + e.message);
    }
}

async function processCheckOut(bookingId) {
    try {
        await apiRequest('/bookings/checkout', 'POST', { bookingId });
        alert(`Guest successfully checked out and room vacated.`);
        loadReceptionDashboardData();
    } catch (e) {
        alert("Check out failed: " + e.message);
    }
}

function filterReceptionTable() {
    const query = document.getElementById('reception-booking-search').value.toLowerCase();
    const rows = document.querySelectorAll('#reception-bookings-table tbody tr');

    rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        if (text.includes(query)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

function switchReceptionTab(tabId) {
    document.querySelectorAll('#reception-dashboard-section .tab-btn').forEach(btn => {
        btn.classList.remove('active-tab');
    });
    document.querySelectorAll('#reception-dashboard-section .dashboard-tab-content').forEach(content => {
        content.classList.remove('active-content');
    });

    const activeBtn = document.querySelector(`button[onclick="switchReceptionTab('${tabId}')"]`);
    if (activeBtn) activeBtn.classList.add('active-tab');
    document.getElementById(tabId).classList.add('active-content');
}

// Admin Tab Navigation
function switchDashboardTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active-tab');
    });
    document.querySelectorAll('.dashboard-tab-content').forEach(content => {
        content.classList.remove('active-content');
    });

    // Add active
    const activeBtn = document.querySelector(`button[onclick="switchDashboardTab('${tabId}')"]`);
    if (activeBtn) activeBtn.classList.add('active-tab');
    document.getElementById(tabId).classList.add('active-content');
}

// Load administrative stats & grids
async function loadAdminDashboardData() {
    try {
        // Fetch all rooms (bypass guest restrictions)
        const rooms = await apiRequest('/rooms');
        roomsList = rooms;

        // Fetch all bookings (requires admin authorization)
        const bookings = await apiRequest('/bookings');
        bookingsList = bookings;

        calculateDashboardMetrics();
        renderBookingsTable(bookings);
        renderRoomsTable(rooms);
        renderAnalyticsCharts();
    } catch (e) {
        alert("Failed to load dashboard: " + e.message);
        handleAdminLogout(); // Kick back if session expired
    }
}

function calculateDashboardMetrics() {
    // Total Revenue (only confirmed/completed bookings)
    const revenue = bookingsList.reduce((acc, curr) => {
        if (curr.status === 'CONFIRMED' || curr.status === 'COMPLETED') {
            return acc + curr.totalAmount;
        }
        return acc;
    }, 0.0);

    // Active Bookings count
    const active = bookingsList.filter(b => b.status === 'CONFIRMED').length;

    // Total rooms count
    const totalRooms = roomsList.length;

    // Occupancy Rate Today:
    // A room is occupied if there's an active booking overlapping with "today"
    const todayStr = formatDate(new Date());
    const today = new Date(todayStr);
    
    let occupiedRoomsCount = 0;
    roomsList.forEach(room => {
        const isOccupied = bookingsList.some(b => {
            if (b.roomId === room.id && b.status === 'CONFIRMED') {
                const checkIn = new Date(b.checkIn);
                const checkOut = new Date(b.checkOut);
                return today >= checkIn && today < checkOut;
            }
            return false;
        });
        if (isOccupied) occupiedRoomsCount++;
    });

    const occupancyRate = totalRooms > 0 ? Math.round((occupiedRoomsCount / totalRooms) * 100) : 0;

    // Set DOM elements
    document.getElementById('admin-stat-revenue').innerText = `$${revenue.toFixed(2)}`;
    document.getElementById('admin-stat-occupancy').innerText = `${occupancyRate}%`;
    document.getElementById('admin-stat-bookings').innerText = active;
    document.getElementById('admin-stat-rooms').innerText = totalRooms;
}

// Render administrative table for bookings
function renderBookingsTable(bookings) {
    const tbody = document.querySelector('#bookings-table tbody');
    tbody.innerHTML = '';

    if (bookings.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--text-muted);">No reservations logs found.</td></tr>`;
        return;
    }

    bookings.forEach(b => {
        const tr = document.createElement('tr');
        
        // Room display
        const room = roomsList.find(r => r.id === b.roomId);
        const roomStr = room ? `Room ${room.number} (${room.type})` : `Suite: ${b.roomId}`;

        // Status badge
        const badgeClass = b.status === 'CONFIRMED' ? 'active-badge' : 'cancelled-badge';

        // Refund detail
        const refundStr = b.status === 'CANCELLED' ? `<span style="color:#ef4444;">Refunded: $${b.refundAmount.toFixed(2)}</span>` : 'N/A';

        // Actions
        const viewInvoiceBtn = `<button class="btn btn-secondary btn-small" onclick="adminViewInvoice('${b.id}')"><i class="fa-solid fa-file-invoice"></i> View Invoice</button>`;
        const cancelBtn = (b.status === 'CONFIRMED') ? `<button class="btn btn-danger btn-small" onclick="adminCancelBooking('${b.id}')"><i class="fa-solid fa-ban"></i> Cancel</button>` : '';

        tr.innerHTML = `
            <td style="font-family:monospace;font-weight:600;">${b.id}</td>
            <td>
                <strong>${b.guestName}</strong><br>
                <span style="font-size:11px;color:var(--text-muted);">${b.guestEmail} | ${b.guestPhone}</span>
            </td>
            <td>${roomStr}</td>
            <td>
                <span style="font-size:11px;">In: ${b.checkIn}</span><br>
                <span style="font-size:11px;">Out: ${b.checkOut}</span>
            </td>
            <td style="font-weight:600;">$${b.totalAmount.toFixed(2)}</td>
            <td>${refundStr}</td>
            <td><span class="booking-badge ${badgeClass}">${b.status}</span></td>
            <td>
                <div style="display:flex;gap:6px;">
                    ${viewInvoiceBtn}
                    ${cancelBtn}
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function filterBookingsTable() {
    const query = document.getElementById('booking-search-input').value.toLowerCase();
    const rows = document.querySelectorAll('#bookings-table tbody tr');

    rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        if (text.includes(query)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

function adminViewInvoice(bookingId) {
    const booking = bookingsList.find(b => b.id === bookingId);
    if (booking) {
        openInvoiceModal(booking);
    }
}

async function adminCancelBooking(bookingId) {
    if (!confirm(`Cancel booking ${bookingId} as admin?`)) return;

    try {
        await apiRequest('/bookings/cancel', 'POST', { bookingId });
        alert("Booking cancelled successfully.");
        loadAdminDashboardData(); // Refresh metrics
    } catch (e) {
        alert("Cancellation failed: " + e.message);
    }
}

// Render administrative table for Suites
function renderRoomsTable(rooms) {
    const tbody = document.querySelector('#rooms-table tbody');
    tbody.innerHTML = '';

    rooms.forEach(r => {
        const tr = document.createElement('tr');
        
        // Status toggle
        const statusText = r.outOfService ? '<span style="color:#ef4444;"><i class="fa-solid fa-triangle-exclamation"></i> Out of Service</span>' : '<span style="color:#10b981;"><i class="fa-solid fa-circle-check"></i> Available</span>';
        
        // Action buttons
        const editBtn = `<button class="btn btn-secondary btn-small" onclick="openRoomEditorModal('${r.id}')"><i class="fa-solid fa-pen-to-square"></i> Edit</button>`;
        const toggleStatusBtn = `<button class="btn btn-accent btn-small" onclick="toggleRoomMaintenance('${r.id}')"><i class="fa-solid fa-toolbox"></i> Toggle Status</button>`;
        const deleteBtn = `<button class="btn btn-danger btn-small" onclick="adminDeleteRoom('${r.id}')"><i class="fa-solid fa-trash"></i> Delete</button>`;

        tr.innerHTML = `
            <td style="font-family:monospace;font-weight:600;">${r.id}</td>
            <td><strong>Room ${r.number}</strong></td>
            <td><span class="room-card-type-badge">${r.type}</span></td>
            <td style="font-weight:600;">$${r.pricePerNight.toFixed(2)}</td>
            <td>${r.capacity} Guests</td>
            <td><span style="font-size:11px;color:var(--text-secondary);">${r.amenities.join(', ')}</span></td>
            <td>${statusText}</td>
            <td>
                <div style="display:flex;gap:6px;">
                    ${editBtn}
                    ${toggleStatusBtn}
                    ${deleteBtn}
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function toggleRoomMaintenance(roomId) {
    const room = roomsList.find(r => r.id === roomId);
    if (!room) return;

    const payload = {
        id: room.id,
        number: room.number,
        type: room.type,
        pricePerNight: room.pricePerNight,
        capacity: room.capacity,
        description: room.description,
        amenities: room.amenities.join(','),
        imageUrl: room.imageUrl,
        outOfService: !room.outOfService
    };

    try {
        await apiRequest('/rooms', 'POST', payload);
        loadAdminDashboardData(); // Refresh UI
        fetchRooms(); // Refresh client view
    } catch(e) {
        alert("Operation Failed: " + e.message);
    }
}

async function adminDeleteRoom(roomId) {
    if (!confirm("Are you sure you want to permanently delete this suite from the directory? This action is irreversible.")) {
        return;
    }

    try {
        await apiRequest(`/rooms?id=${roomId}`, 'DELETE');
        alert("Suite deleted successfully.");
        loadAdminDashboardData();
        fetchRooms();
    } catch (e) {
        alert("Delete failed: " + e.message);
    }
}

// ----------------------------------------------------
// ADMIN ROOM CONFIG EDITOR MODAL
// ----------------------------------------------------
function openRoomEditorModal(roomId = null) {
    const form = document.getElementById('room-editor-form');
    const modalTitle = document.getElementById('room-editor-title');
    const errorBox = document.getElementById('room-editor-error');
    errorBox.classList.add('hidden');
    form.reset();

    if (roomId) {
        // Edit Room Mode
        modalTitle.innerText = "Edit Suite Configuration";
        const room = roomsList.find(r => r.id === roomId);
        if (!room) return;

        document.getElementById('edit-room-id').value = room.id;
        document.getElementById('edit-room-number').value = room.number;
        document.getElementById('edit-room-type').value = room.type;
        document.getElementById('edit-room-price').value = room.pricePerNight;
        document.getElementById('edit-room-capacity').value = room.capacity;
        document.getElementById('edit-room-description').value = room.description;
        document.getElementById('edit-room-amenities').value = room.amenities.join(', ');
        document.getElementById('edit-room-image').value = room.imageUrl || '';
        document.getElementById('edit-room-outofservice').checked = room.outOfService;
    } else {
        // Create Room Mode
        modalTitle.innerText = "Register New Suite";
        document.getElementById('edit-room-id').value = '';
        prefillRoomEditorDefaults();
    }

    document.getElementById('room-editor-modal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function prefillRoomEditorDefaults() {
    const isEditMode = document.getElementById('edit-room-id').value !== '';
    if (isEditMode) return;

    const type = document.getElementById('edit-room-type').value;
    const priceInput = document.getElementById('edit-room-price');
    const capacityInput = document.getElementById('edit-room-capacity');
    const descInput = document.getElementById('edit-room-description');
    const amenitiesInput = document.getElementById('edit-room-amenities');

    if (type === 'SINGLE') {
        priceInput.value = 80;
        capacityInput.value = 1;
        descInput.value = "Cozy and detailed space, ideal for solo business professionals or travelers.";
        amenitiesInput.value = "Wi-Fi, AC, TV, Coffee Maker, Workspace";
    } else if (type === 'DOUBLE') {
        priceInput.value = 120;
        capacityInput.value = 2;
        descInput.value = "Comfortable king bed and premium furnishings, perfect for couples.";
        amenitiesInput.value = "Wi-Fi, AC, TV, Mini-bar, Room Service";
    } else if (type === 'DELUXE') {
        priceInput.value = 180;
        capacityInput.value = 2;
        descInput.value = "Luxury suite offering high floor scenic layouts and bespoke marble fixtures.";
        amenitiesInput.value = "Wi-Fi, AC, TV, Mini-bar, Bathtub, Daybed, Room Service";
    } else if (type === 'SUITE') {
        priceInput.value = 320;
        capacityInput.value = 4;
        descInput.value = "Ultimate executive layout including dining lounge, personal butler services, and skyline balconies.";
        amenitiesInput.value = "Wi-Fi, AC, TV, Mini-bar, Bathtub, Jacuzzi, Kitchenette, Balcony, 24/7 Butler";
    }
}

function closeRoomEditorModal() {
    document.getElementById('room-editor-modal').classList.add('hidden');
    document.body.style.overflow = 'auto';
}

async function handleSaveRoom(event) {
    event.preventDefault();
    const errorBox = document.getElementById('room-editor-error');
    errorBox.classList.add('hidden');

    const id = document.getElementById('edit-room-id').value;
    const number = document.getElementById('edit-room-number').value.trim();
    const type = document.getElementById('edit-room-type').value;
    const price = document.getElementById('edit-room-price').value;
    const capacity = document.getElementById('edit-room-capacity').value;
    const description = document.getElementById('edit-room-description').value.trim();
    const amenities = document.getElementById('edit-room-amenities').value;
    const imageUrl = document.getElementById('edit-room-image').value.trim();
    const outOfService = document.getElementById('edit-room-outofservice').checked;

    const payload = {
        id,
        number,
        type,
        pricePerNight: price,
        capacity,
        description,
        amenities,
        imageUrl,
        outOfService
    };

    try {
        await apiRequest('/rooms', 'POST', payload);
        closeRoomEditorModal();
        loadAdminDashboardData();
        fetchRooms();
    } catch (e) {
        errorBox.innerText = e.message;
        errorBox.classList.remove('hidden');
    }
}

// ----------------------------------------------------
// CUSTOM CANVAS GRAPHS GENERATOR (NO LIBRARIES)
// ----------------------------------------------------
function renderAnalyticsCharts() {
    renderRoomTypeBarChart();
    renderOccupancyDonutChart();
}

function renderRoomTypeBarChart() {
    const canvas = document.getElementById('chart-room-type');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    
    // Clear canvas and resize dynamically
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = 300 * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = 300;

    // Compute stats
    const counts = { SINGLE: 0, DOUBLE: 0, DELUXE: 0, SUITE: 0 };
    const revs = { SINGLE: 0, DOUBLE: 0, DELUXE: 0, SUITE: 0 };

    // Find rooms in active bookings
    bookingsList.forEach(b => {
        if (b.status === 'CONFIRMED' || b.status === 'COMPLETED') {
            const room = roomsList.find(r => r.id === b.roomId);
            if (room) {
                counts[room.type]++;
                revs[room.type] += b.totalAmount;
            }
        }
    });

    // Draw parameters
    const types = ['SINGLE', 'DOUBLE', 'DELUXE', 'SUITE'];
    const maxRev = Math.max(...types.map(t => revs[t]), 100); // at least 100 for scaling

    // Draw background grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#64748b'; // Label colors
    ctx.font = '10px sans-serif';

    const chartHeight = h - 60;
    const chartWidth = w - 60;
    const startX = 50;
    const startY = h - 40;

    // Y Axis Grid lines
    for (let i = 0; i <= 4; i++) {
        const gridY = startY - (chartHeight / 4) * i;
        ctx.beginPath();
        ctx.moveTo(startX, gridY);
        ctx.lineTo(startX + chartWidth, gridY);
        ctx.stroke();

        // Label
        const val = Math.round((maxRev / 4) * i);
        ctx.fillText(`$${val}`, 10, gridY + 3);
    }

    // Draw Bars
    const barWidth = Math.min(60, chartWidth / 8);
    const spacing = (chartWidth - (barWidth * 4)) / 5;

    types.forEach((type, index) => {
        const rev = revs[type];
        const barHeight = (rev / maxRev) * chartHeight;
        const x = startX + spacing + (barWidth + spacing) * index;
        const y = startY - barHeight;

        // Gradient for bars
        const grad = ctx.createLinearGradient(x, y, x, startY);
        if (type === 'SINGLE') {
            grad.addColorStop(0, '#60a5fa');
            grad.addColorStop(1, '#1d4ed8');
        } else if (type === 'DOUBLE') {
            grad.addColorStop(0, '#34d399');
            grad.addColorStop(1, '#047857');
        } else if (type === 'DELUXE') {
            grad.addColorStop(0, '#f472b6');
            grad.addColorStop(1, '#be185d');
        } else if (type === 'SUITE') {
            grad.addColorStop(0, '#fbbf24');
            grad.addColorStop(1, '#b45309');
        }

        // Draw shadow
        ctx.shadowColor = 'rgba(0,0,0,0.3)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 4;

        // Draw bar
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, [4, 4, 0, 0]);
        ctx.fill();

        // Reset shadow
        ctx.shadowBlur = 0;

        // Label underneath
        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(type, x + barWidth / 2, startY + 18);

        // Count above
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(`${counts[type]} bk`, x + barWidth / 2, y - 8);
    });
}

function renderOccupancyDonutChart() {
    const canvas = document.getElementById('chart-occupancy');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    
    // Clear canvas and resize dynamically
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = 300 * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = 300;

    // Stat aggregates
    let confirmed = 0;
    let cancelled = 0;
    let completed = 0;

    bookingsList.forEach(b => {
        if (b.status === 'CONFIRMED') confirmed++;
        else if (b.status === 'CANCELLED') cancelled++;
        else if (b.status === 'COMPLETED') completed++;
    });

    const total = confirmed + cancelled + completed;
    
    const centerX = w / 2 - 50;
    const centerY = h / 2;
    const radius = 70;
    const innerRadius = 45;

    if (total === 0) {
        ctx.fillStyle = '#64748b';
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText("No reservations data logged yet.", w / 2, h / 2);
        return;
    }

    const segments = [
        { count: confirmed, color: '#d97706', label: 'Confirmed' },
        { count: completed, color: '#10b981', label: 'Completed' },
        { count: cancelled, color: '#ef4444', label: 'Cancelled' }
    ];

    let currentAngle = -Math.PI / 2;

    segments.forEach(seg => {
        if (seg.count === 0) return;
        const angle = (seg.count / total) * (Math.PI * 2);

        // Draw slice
        ctx.fillStyle = seg.color;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + angle);
        ctx.arc(centerX, centerY, innerRadius, currentAngle + angle, currentAngle, true);
        ctx.closePath();
        ctx.fill();

        currentAngle += angle;
    });

    // Draw central text info
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(total.toString(), centerX, centerY + 2);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '9px sans-serif';
    ctx.fillText("RESERVATIONS", centerX, centerY + 14);

    // Draw Legends side list
    const legendX = centerX + radius + 30;
    const legendYStart = centerY - 30;

    segments.forEach((seg, index) => {
        const y = legendYStart + index * 24;

        // Dot
        ctx.fillStyle = seg.color;
        ctx.beginPath();
        ctx.arc(legendX, y, 6, 0, Math.PI * 2);
        ctx.fill();

        // Label details
        ctx.fillStyle = '#f8fafc';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'left';
        
        const percent = Math.round((seg.count / total) * 100);
        ctx.fillText(`${seg.label}: ${seg.count} (${percent}%)`, legendX + 16, y + 4);
    });
}
