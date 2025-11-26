const adminEvents = document.getElementById("adminEvents");
const regsDiv = document.getElementById("registrations");
const createBtn = document.getElementById("createEvent");

const titleInput = document.getElementById("title");
const descInput = document.getElementById("description");
const dateInput = document.getElementById("date");
const venueInput = document.getElementById("venue");
const deptInput = document.getElementById("department");
const maxSeatsInput = document.getElementById("maxSeats");

createBtn.onclick = async () => {
  const payload = {
    title: titleInput.value,
    description: descInput.value,
    date: dateInput.value,
    venue: venueInput.value,
    department: deptInput.value,
    maxSeats: maxSeatsInput.value,
  };

  if (!payload.title || !payload.date) {
    alert("Title and Date are required");
    return;
  }

  await fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  alert("Event created");
  titleInput.value = "";
  descInput.value = "";
  dateInput.value = "";
  venueInput.value = "";
  deptInput.value = "";
  maxSeatsInput.value = "";

  loadAdminEvents();
};

async function loadAdminEvents() {
  const res = await fetch("/api/events");
  const events = await res.json();

  adminEvents.innerHTML = "";

  if (!events.length) {
    adminEvents.innerHTML = "<p>No events created yet.</p>";
    return;
  }

  events.forEach((ev) => {
    const div = document.createElement("div");
    div.className = "card";

    const dateStr = new Date(ev.date).toLocaleString();

    div.innerHTML = `
      <h3>${ev.title}</h3>
      <p>${ev.description || ""}</p>
      <p><strong>Date:</strong> ${dateStr}</p>
      <p><strong>Venue:</strong> ${ev.venue || "-"}</p>
      <p><strong>Department:</strong> ${ev.department || "-"}</p>
      <p><strong>Max Seats:</strong> ${ev.maxSeats || "-"}</p>
      <button onclick="deleteEvent('${ev._id}')">Delete</button>
      <button onclick="loadRegs('${ev._id}')">View Registrations</button>
    `;

    adminEvents.appendChild(div);
  });
}

async function deleteEvent(id) {
  if (!confirm("Delete this event and its registrations?")) return;

  await fetch(`/api/events/${id}`, { method: "DELETE" });
  alert("Event deleted");
  loadAdminEvents();
}

async function loadRegs(id) {
  const res = await fetch(`/api/events/${id}/registrations`);
  const regs = await res.json();

  regsDiv.innerHTML = "<h3>Registrations</h3>";

  if (!regs.length) {
    regsDiv.innerHTML += "<p>No registrations yet.</p>";
    return;
  }

  regs.forEach((r) => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <p><strong>Name:</strong> ${r.studentName} (${r.usn})</p>
      <p><strong>Dept:</strong> ${r.department || "-"}</p>
      <p><strong>Email:</strong> ${r.email || "-"}</p>
      <p><strong>Phone:</strong> ${r.phone || "-"}</p>
      <p><strong>Registered At:</strong> ${new Date(
        r.registeredAt
      ).toLocaleString()}</p>
    `;
    regsDiv.appendChild(div);
  });
}

loadAdminEvents();

// Make functions global for inline onclick
window.deleteEvent = deleteEvent;
window.loadRegs = loadRegs;
