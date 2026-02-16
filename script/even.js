document.addEventListener("DOMContentLoaded", () => {

    // Home Page
    if (document.getElementById("featuredEvents")) {
        displayFeaturedEvents();
        displayUpcomingEvents();
    }

    // Events Page
    if (document.getElementById("allEvents")) {
        displayAllEvents();

        const searchInput = document.getElementById("searchInput");
        const categoryFilter = document.getElementById("categoryFilter");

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
    }

    // Event Details Page
    if (document.getElementById("eventDetailsContainer")) {
        displayEventDetails();
    }

});






function displayEventDetails() {
    const container = document.getElementById("eventDetailsContainer");

    const params = new URLSearchParams(window.location.search);
    const eventId = Number(params.get("id"));

    console.log("Event ID from URL:", eventId); // For debugging

    const event = events.find(e => e.id === eventId);

    if (!event) {
        container.innerHTML = "<p>Event not found.</p>";
        return;
    }

    container.innerHTML = `
        <div class="event-card">
            <h2>${event.title}</h2>
            <p><strong>Date:</strong> ${event.date}</p>
            <p><strong>Location:</strong> ${event.location}</p>
            <p>${event.description}</p>
        </div>
    `;
}
