let buses = [
  { id: "PB-12-4821", number: "PB-12-4821", source: "Ropar", destination: "Chandigarh", departure: "08:15 AM", fare: 75, duration: "1 hr 20 min", crowd: "Low", crowdClass: "low", status: "On schedule" },
  { id: "PB-12-5734", number: "PB-12-5734", source: "Ropar", destination: "Chandigarh", departure: "09:40 AM", fare: 85, duration: "1 hr 15 min", crowd: "Medium", crowdClass: "medium", status: "Approaching Kurali" },
  { id: "PB-12-6190", number: "PB-12-6190", source: "Ropar", destination: "Chandigarh", departure: "11:05 AM", fare: 70, duration: "1 hr 30 min", crowd: "High", crowdClass: "high", status: "Departed Ropar" },
  { id: "PB-12-8043", number: "PB-12-8043", source: "Ropar", destination: "Chandigarh", departure: "12:35 PM", fare: 80, duration: "1 hr 25 min", crowd: "Low", crowdClass: "low", status: "On schedule" },
  { id: "PB-12-9106", number: "PB-12-9106", source: "Ropar", destination: "Chandigarh", departure: "02:10 PM", fare: 90, duration: "1 hr 15 min", crowd: "Medium", crowdClass: "medium", status: "On schedule" },
  { id: "PB-12-2368", number: "PB-12-2368", source: "Ropar", destination: "Chandigarh", departure: "04:45 PM", fare: 75, duration: "1 hr 30 min", crowd: "Low", crowdClass: "low", status: "On schedule" },
  { id: "PB-12-7402", number: "PB-12-7402", source: "Chandigarh", destination: "Ropar", departure: "01:20 PM", fare: 80, duration: "1 hr 25 min", crowd: "Low", crowdClass: "low", status: "On schedule" },
  { id: "PB-12-8264", number: "PB-12-8264", source: "Chandigarh", destination: "Ropar", departure: "04:30 PM", fare: 85, duration: "1 hr 20 min", crowd: "Medium", crowdClass: "medium", status: "On schedule" },
  { id: "PB-16-3085", number: "PB-16-3085", source: "Ropar", destination: "Anandpur Sahib", departure: "10:30 AM", fare: 55, duration: "55 min", crowd: "Low", crowdClass: "low", status: "On schedule" },
  { id: "PB-16-5073", number: "PB-16-5073", source: "Ropar", destination: "Anandpur Sahib", departure: "01:45 PM", fare: 60, duration: "1 hr", crowd: "Medium", crowdClass: "medium", status: "On schedule" },
  { id: "PB-16-4216", number: "PB-16-4216", source: "Anandpur Sahib", destination: "Ropar", departure: "12:10 PM", fare: 60, duration: "1 hr", crowd: "Medium", crowdClass: "medium", status: "Approaching Ropar" },
  { id: "PB-16-6024", number: "PB-16-6024", source: "Anandpur Sahib", destination: "Ropar", departure: "03:30 PM", fare: 55, duration: "55 min", crowd: "Low", crowdClass: "low", status: "On schedule" }
];

const busList = document.querySelector("#bus-list");
const sourceSelect = document.querySelector("#source");
const destinationSelect = document.querySelector("#destination");
const locationButton = document.querySelector("#use-location");
const locationStatus = document.querySelector("#location-status");
const favoritesKey = "bus-wise-favourite-routes";
let activeBuses = [];
let toastTimer;
const demoStops = [
  { name: "Ropar", latitude: 30.9667, longitude: 76.5333 },
  { name: "Chandigarh", latitude: 30.7333, longitude: 76.7794 },
  { name: "Anandpur Sahib", latitude: 31.2380, longitude: 76.5000 }
];

function getFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(favoritesKey) || "[]");
    return Array.isArray(saved) ? saved.filter((id) => buses.some((bus) => bus.id === id)) : [];
  } catch (error) {
    console.error("Could not read saved BUS-WISE favourites.", error);
    return [];
  }
}

function setFavorites(favorites) {
  try {
    localStorage.setItem(favoritesKey, JSON.stringify(favorites));
  } catch (error) {
    console.error("Could not save BUS-WISE favourites.", error);
    showToast("Your browser could not save this favourite. Please check storage settings.");
  }
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 3000);
}

function renderBuses(source, destination) {
  activeBuses = buses.filter((bus) => bus.source === source && bus.destination === destination);
  document.querySelector("#results-title").textContent = `Buses from ${source} to ${destination}`;
  document.querySelector("#results-count").textContent = `${activeBuses.length} sample ${activeBuses.length === 1 ? "bus" : "buses"}`;
  document.querySelector("#missed-result").hidden = true;

  if (!activeBuses.length) {
    busList.innerHTML = `<div class="empty-results">No sample buses are listed for ${source} to ${destination} yet. Try another route.</div>`;
    return;
  }
  const favorites = getFavorites();
  busList.innerHTML = activeBuses.map((bus) => `
    <article class="bus-card">
      <div class="bus-number"><span class="bus-number-icon"><svg class="icon"><use href="#i-bus"></use></svg></span><span><b>${bus.number}</b><small>Intercity · Express</small></span></div>
      <div class="route-value"><span><b>${bus.source}</b><small>Source</small></span><svg class="icon"><use href="#i-arrow"></use></svg><span><b>${bus.destination}</b><small>Destination</small></span></div>
      <div class="metric"><span class="metric-label"><svg class="icon"><use href="#i-clock"></use></svg>DEPARTURE</span><b>${bus.departure}</b><small>Scheduled</small></div>
      <div class="metric"><span class="metric-label"><svg class="icon"><use href="#i-wallet"></use></svg>EST. FARE</span><b>₹${bus.fare}</b><small>Per passenger</small></div>
      <div class="metric"><span class="metric-label"><svg class="icon"><use href="#i-clock"></use></svg>TRAVEL TIME</span><b>${bus.duration}</b><small><span class="crowd ${bus.crowdClass}"><i></i>${bus.crowd} crowd</span></small></div>
      <button class="favorite-button ${favorites.includes(bus.id) ? "is-favorite" : ""}" type="button" data-favorite="${bus.id}" aria-label="${favorites.includes(bus.id) ? "Remove" : "Add"} ${bus.number} ${favorites.includes(bus.id) ? "from" : "to"} favourites" aria-pressed="${favorites.includes(bus.id)}"><svg class="icon"><use href="#i-heart"></use></svg></button>
    </article>`).join("");
}

function renderFavorites() {
  const container = document.querySelector("#favourites-content");
  const favorites = getFavorites();
  const selectedBuses = favorites.map((id) => buses.find((bus) => bus.id === id)).filter(Boolean);
  if (!selectedBuses.length) {
    container.innerHTML = '<div class="favorites-empty">No favourite buses saved yet. Tap the <span aria-label="heart">♡</span> on any bus above to keep it here. <a href="#journeys">Find a bus</a></div>';
    return;
  }
  container.innerHTML = selectedBuses.map((bus) => `
    <article class="favorite-card">
      <div class="favorite-route"><span class="favorite-route-icon"><svg class="icon"><use href="#i-route"></use></svg></span><span><b>${bus.source} <span aria-hidden="true">→</span> ${bus.destination}</b><small>${bus.number} · ${bus.departure} · Est. ₹${bus.fare}</small></span></div>
      <button class="favorite-remove" type="button" data-remove-favorite="${bus.id}" aria-label="Remove ${bus.number} from favourites">Remove</button>
    </article>`).join("");
}

function getNextDeparture(routeBuses, travelDate) {
  const toMinutes = (time) => {
    const [clock, period] = time.split(" ");
    const [rawHours, minutes] = clock.split(":").map(Number);
    const hours = rawHours % 12 + (period === "PM" ? 12 : 0);
    return hours * 60 + minutes;
  };
  const departures = [...routeBuses].sort((a, b) => toMinutes(a.departure) - toMinutes(b.departure));
  const today = new Date();
  const todayString = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  if (travelDate !== todayString) return { bus: departures[0], isTomorrow: false };
  const currentMinutes = today.getHours() * 60 + today.getMinutes();
  const nextBus = departures.find((bus) => toMinutes(bus.departure) > currentMinutes);
  return nextBus ? { bus: nextBus, isTomorrow: false } : { bus: departures[0], isTomorrow: true };
}

function renderBusOptions() {
  const options = buses.map((bus) => `<option value="${bus.id}">${bus.number} · ${bus.source} to ${bus.destination} · ${bus.departure}</option>`).join("");
  document.querySelector("#track-select").innerHTML = options;
  document.querySelector("#report-bus").innerHTML = `<option value="">Choose a sample bus</option>${options}`;
}

function distanceInKm(latitude1, longitude1, latitude2, longitude2) {
  const radians = (degrees) => degrees * Math.PI / 180;
  const latitudeDifference = radians(latitude2 - latitude1);
  const longitudeDifference = radians(longitude2 - longitude1);
  const haversine = Math.sin(latitudeDifference / 2) ** 2
    + Math.cos(radians(latitude1)) * Math.cos(radians(latitude2))
    * Math.sin(longitudeDifference / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

locationButton.addEventListener("click", () => {
  if (!navigator.geolocation) {
    locationStatus.textContent = "Location is not supported by this browser.";
    return;
  }

  locationButton.disabled = true;
  locationStatus.textContent = "Requesting location permission… Your coordinates stay on this device.";
  navigator.geolocation.getCurrentPosition((position) => {
    locationButton.disabled = false;
    fetch("/api/gps", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        busId: null,
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy
      })
    }).catch((error) => console.error("Could not save GPS location.", error));

    const nearestStop = demoStops
      .map((stop) => ({
        ...stop,
        distance: distanceInKm(position.coords.latitude, position.coords.longitude, stop.latitude, stop.longitude)
      }))
      .sort((first, second) => first.distance - second.distance)[0];

    if (nearestStop.distance > 50) {
      locationStatus.textContent = `Your location is about ${Math.round(nearestStop.distance)} km from the nearest sample stop (${nearestStop.name}). This demo only matches locations within 50 km; your route was not changed.`;
      return;
    }

    sourceSelect.value = nearestStop.name;
    const hasSelectedRoute = buses.some((bus) => bus.source === nearestStop.name && bus.destination === destinationSelect.value);
    if (!hasSelectedRoute) {
      const availableRoute = buses.find((bus) => bus.source === nearestStop.name);
      if (availableRoute) destinationSelect.value = availableRoute.destination;
    }
    const distanceLabel = nearestStop.distance < 1 ? "less than 1 km" : `about ${Math.round(nearestStop.distance)} km`;
    locationStatus.textContent = `Nearest sample stop: ${nearestStop.name} (${distanceLabel} away). Starting point selected. Location saved to the local BUS-WISE database.`;
  }, (error) => {
    locationButton.disabled = false;
    const messages = {
      1: "Location permission was denied. Allow location access in your browser settings to use this feature.",
      2: "Your location is currently unavailable. Check your device location settings and try again.",
      3: "The location request timed out. Please try again."
    };
    locationStatus.textContent = messages[error.code] || "We couldn't get your location. Please try again.";
  }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 });
});

document.querySelector("#search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  renderBuses(sourceSelect.value, destinationSelect.value);
  document.querySelector("#results-heading").scrollIntoView({ behavior: "smooth", block: "start" });
});

document.querySelector("#swap-route").addEventListener("click", () => {
  const source = sourceSelect.value;
  sourceSelect.value = destinationSelect.value;
  destinationSelect.value = source;
});

busList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-favorite]");
  if (!button) return;
  const id = button.dataset.favorite;
  const favorites = getFavorites();
  const updated = favorites.includes(id) ? favorites.filter((favorite) => favorite !== id) : [...favorites, id];
  setFavorites(updated);
  renderBuses(sourceSelect.value, destinationSelect.value);
  renderFavorites();
  showToast(updated.includes(id) ? "Bus added to your favourites." : "Bus removed from your favourites.");
});

document.querySelector("#favourites-content").addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove-favorite]");
  if (!button) return;
  setFavorites(getFavorites().filter((id) => id !== button.dataset.removeFavorite));
  renderBuses(sourceSelect.value, destinationSelect.value);
  renderFavorites();
  showToast("Bus removed from your favourites.");
});

document.querySelector("#missed-bus").addEventListener("click", () => {
  if (!activeBuses.length) {
    showToast("Search a route with sample buses first to find the next departure.");
    return;
  }
  const { bus: nextBus, isTomorrow } = getNextDeparture(activeBuses, dateInput.value);
  const result = document.querySelector("#missed-result");
  result.innerHTML = `<b>Your next sample bus is ${nextBus.number} at ${nextBus.departure}${isTomorrow ? " tomorrow" : ""}.</b> ${nextBus.source} to ${nextBus.destination} · Estimated fare ₹${nextBus.fare} · ${nextBus.duration}.`;
  result.hidden = false;
});

document.querySelector("#track-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const bus = buses.find((item) => item.id === document.querySelector("#track-select").value);
  if (!bus) return;
  const statusElement = document.querySelector("#track-status");
  statusElement.textContent = `Sample status: ${bus.status} · Estimated journey ~${bus.duration} · ${bus.source} → ${bus.destination}.`;
  try {
    const response = await fetch(`/api/buses/${encodeURIComponent(bus.id)}`);
    if (!response.ok) return;
    const data = await response.json();
    if (data.liveLocation) {
      statusElement.textContent += ` Latest GPS update: ${data.liveLocation.latitude.toFixed(4)}, ${data.liveLocation.longitude.toFixed(4)} · accuracy ${Math.round(data.liveLocation.accuracy || 0)} m.`;
    }
  } catch (error) {
    console.error("Could not load live GPS status.", error);
  }
});

document.querySelector("#report-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const busId = document.querySelector("#report-bus").value;
  const reason = document.querySelector("#report-reason").value;
  if (!busId || !reason) {
    document.querySelector("#report-message").textContent = "Choose a bus and a reason to submit this demo report.";
    return;
  }
  const bus = buses.find((item) => item.id === busId);
  const details = document.querySelector("#report-details").value;
  try {
    const response = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ busId, reason, details })
    });
    if (!response.ok) throw new Error("The server could not save the report.");
    document.querySelector("#report-message").textContent = `Report saved for ${bus.number}: “${reason}”.`;
    event.currentTarget.reset();
  } catch (error) {
    console.error("Could not save delay report.", error);
    document.querySelector("#report-message").textContent = "Could not save the report. Make sure the BUS-WISE server is running.";
  }
});

const menuToggle = document.querySelector("#menu-toggle");
const navLinks = document.querySelector("#nav-links");
menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  menuToggle.querySelector("use").setAttribute("href", isOpen ? "#i-close" : "#i-menu");
});
navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    menuToggle.querySelector("use").setAttribute("href", "#i-menu");
  }
});

const dateInput = document.querySelector("#travel-date");
const today = new Date();
dateInput.value = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
dateInput.min = dateInput.value;

async function initializeBuses() {
  try {
    const response = await fetch("/api/buses");
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data.buses) && data.buses.length) buses = data.buses;
    }
  } catch (error) {
    console.warn("The local BUS-WISE API was unavailable. Using the built-in demo bus list.", error);
  }
  renderBusOptions();
  renderBuses(sourceSelect.value, destinationSelect.value);
  renderFavorites();
}

initializeBuses();
