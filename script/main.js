// ===============================
// Sample Events Data
// ===============================

const events = [
    {
        id: 1,
        title: "Campus Leadership Seminar",
        date: "2026-03-20",
        location: "Main Auditorium",
        lat: -1.2921,
        lng: 36.8219,
        description: "Join us for an inspiring leadership seminar featuring guest speakers.",
        category: "academic",
        featured: true
    },
    {
        id: 2,
        title: "Tech Club Workshop",
        date: "2026-03-22",
        location: "ICT Hall",
        lat: -1.2930,
        lng: 36.8225,
        description: "Hands-on coding and web development workshop.",
        category: "academic",
        featured: true
    },
    {
        id: 3,
        title: "Campus Worship Night",
        date: "2026-03-25",
        location: "University Chapel",
        lat: -1.2915,
        lng: 36.8205,
        description: "An uplifting spiritual gathering for all students.",
        category: "social",
        featured: false
    },
    {
        id: 4,
        title: "Entrepreneurship Summit",
        date: "2026-03-28",
        location: "Conference Center",
        lat: -1.2940,
        lng: 36.8230,
        description: "Learn from successful entrepreneurs and business leaders.",
        category: "academic",
        featured: false
    },
    {
        id: 5,
        title: "Sports Festival",
        date: "2026-04-02",
        location: "Sports Complex",
        lat: -1.2900,
        lng: 36.8190,
        description: "A fun day of competitive and recreational sports activities.",
        category: "sports",
        featured: true
    },
    {
        id: 6,
        title: "Summer Music Festival",
        date: "2026-07-02",
        location: "Sports Complex",
        lat: -1.2895,
        lng: 36.8185,
        description: "Fun music and social activities.",
        category: "social",
        featured: true
    }
];


// ===============================
// Utility: Format Date
// ===============================

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}


// ===============================
// Saved Events (localStorage)
// ===============================

function getSavedEvents() {
    return JSON.parse(localStorage.getItem("savedEvents")) || [];
}

function saveEvent(id) {
    const saved = getSavedEvents();
    if (!saved.includes(id)) {
        saved.push(id);
        localStorage.setItem("savedEvents", JSON.stringify(saved));
    }
}

function removeSavedEvent(id) {
    let saved = getSavedEvents();
    saved = saved.filter(eventId => eventId !== id);
    localStorage.setItem("savedEvents", JSON.stringify(saved));
}

function isEventSaved(id) {
    return getSavedEvents().includes(id);
}


// ===============================
// Create Event Card
// ===============================

function createEventCard(event) {
    const card = document.createElement("div");
    card.classList.add("event-card");

    card.innerHTML = `
        <h3>${event.title}</h3>
        <p><strong>Date:</strong> ${formatDate(event.date)}</p>
        <p><strong>Location:</strong> ${event.location}</p>
        <p>${event.description}</p>

        <a href="event-details.html?id=${event.id}" class="btn">View Details</a>
        <button class="save-btn" data-id="${event.id}">
            ${isEventSaved(event.id) ? "Unsave" : "Save Event"}
        </button>
    `;

    return card;
}


// ===============================
// Home Page
// ===============================

function displayFeaturedEvents() {
    const container = document.getElementById("featuredEvents");
    if (!container) return;

    container.innerHTML = "";

    events
        .filter(event => event.featured)
        .forEach(event => {
            container.appendChild(createEventCard(event));
        });
}

function displayUpcomingEvents() {
    const container = document.getElementById("upcomingEvents");
    if (!container) return;

    container.innerHTML = "";

    [...events]
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, 5)
        .forEach(event => {
            container.appendChild(createEventCard(event));
        });
}


// ===============================
// Events List Page
// ===============================

function displayAllEvents(filteredEvents = events) {
    const container = document.getElementById("allEvents");
    if (!container) return;

    container.innerHTML = "";

    if (filteredEvents.length === 0) {
        container.innerHTML = "<p>No events found.</p>";
        return;
    }

    filteredEvents.forEach(event => {
        container.appendChild(createEventCard(event));
    });
}

function initializeFilters() {
    const searchInput = document.getElementById("searchInput");
    const categoryFilter = document.getElementById("categoryFilter");

    if (!searchInput || !categoryFilter) return;

    function applyFilters() {
        const searchValue = searchInput.value.toLowerCase();
        const selectedCategory = categoryFilter.value;

        const filtered = events.filter(event => {
            const matchesSearch =
                event.title.toLowerCase().includes(searchValue) ||
                event.description.toLowerCase().includes(searchValue);

            const matchesCategory =
                selectedCategory === "all" ||
                event.category === selectedCategory;

            return matchesSearch && matchesCategory;
        });

        displayAllEvents(filtered);
    }

    searchInput.addEventListener("input", applyFilters);
    categoryFilter.addEventListener("change", applyFilters);

    displayAllEvents();
}


// ===============================
// Event Details Page + Map
// ===============================

function initializeEventMap(event) {
    const mapContainer = document.getElementById("map");
    if (!mapContainer || !event.lat || !event.lng) return;

    const map = L.map("map").setView([event.lat, event.lng], 15);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);

    L.marker([event.lat, event.lng])
        .addTo(map)
        .bindPopup(`<b>${event.title}</b><br>${event.location}`)
        .openPopup();
}

function displayEventDetails() {
    const container = document.getElementById("eventDetailsContainer");
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const eventId = params.get("id");

    if (!eventId) {
        container.innerHTML = "<p>No event selected.</p>";
        return;
    }

    const event = events.find(e => String(e.id) === String(eventId));

    if (!event) {
        container.innerHTML = "<p>Event not found.</p>";
        return;
    }

    container.innerHTML = `
        <h2>${event.title}</h2>
        <p><strong>Date:</strong> ${formatDate(event.date)}</p>
        <p><strong>Location:</strong> ${event.location}</p>
        <p>${event.description}</p>

        <button class="save-btn" data-id="${event.id}">
            ${isEventSaved(event.id) ? "Unsave" : "Save Event"}
        </button>

        <br><br>
        <div id="map" style="height: 400px; margin-top: 20px;"></div>

        <a href="events.html" class="btn">Back to Events</a>
    `;

    // Initialize Leaflet map after DOM updates
    setTimeout(() => {
        initializeEventMap(event);
    }, 100);
}


// ===============================
// Calendar Page
// ===============================

function initializeCalendar() {
    const calendarEl = document.getElementById("calendar");
    if (!calendarEl || typeof FullCalendar === "undefined") return;

    const calendarEvents = events.map(event => ({
        title: event.title,
        start: event.date,
        url: `event-details.html?id=${event.id}`
    }));

    const calendar = new FullCalendar.Calendar(calendarEl, {
        initialView: "dayGridMonth",
        headerToolbar: {
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek"
        },
        events: calendarEvents
    });

    calendar.render();
}


// ===============================
// Saved Events Page
// ===============================

function displaySavedEvents() {
    const container = document.getElementById("savedEventsContainer");
    if (!container) return;

    container.innerHTML = "";

    const savedIds = getSavedEvents();

    if (savedIds.length === 0) {
        container.innerHTML = "<p>No saved events yet.</p>";
        return;
    }

    const savedEvents = events.filter(event =>
        savedIds.includes(event.id)
    );

    savedEvents.forEach(event => {
        container.appendChild(createEventCard(event));
    });
}


// ===============================
// Browser Notifications
// ===============================

function requestNotificationPermission() {
    if (!("Notification" in window)) return;

    if (Notification.permission === "default") {
        Notification.requestPermission();
    }
}

function sendNotification(title, message) {
    if (Notification.permission === "granted") {
        new Notification(title, {
            body: message
        });
    }
}

function checkUpcomingSavedEvents() {
    const savedIds = getSavedEvents();
    if (savedIds.length === 0) return;

    const today = new Date().toISOString().split("T")[0];

    const upcoming = events.filter(event =>
        savedIds.includes(event.id) && event.date === today
    );

    upcoming.forEach(event => {
        sendNotification(
            "Event Today 🎉",
            `${event.title} is happening today at ${event.location}`
        );
    });
}


// ===============================
// Global Save Button Click Handler
// ===============================

document.addEventListener("click", function (e) {
    if (e.target.classList.contains("save-btn")) {
        const id = parseInt(e.target.dataset.id);

        if (isEventSaved(id)) {
            removeSavedEvent(id);
            e.target.textContent = "Save Event";
        } else {
            saveEvent(id);
            e.target.textContent = "Unsave";
        }

        displaySavedEvents();
    }
});


// ===============================
// Initialize Everything
// ===============================

document.addEventListener("DOMContentLoaded", () => {
    displayFeaturedEvents();
    displayUpcomingEvents();
    initializeFilters();
    displayEventDetails();
    initializeCalendar();
    displaySavedEvents();

    requestNotificationPermission();
    checkUpcomingSavedEvents();
});
