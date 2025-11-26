const eventsDiv = document.getElementById("events");
const regForm = document.getElementById("regForm");
const eventTitleSpan = document.getElementById("eventTitle");
const submitRegBtn = document.getElementById("submitReg");

let activeEventId = "";

// Load events on page load
async function loadEvents() {
  const res = await fetch("/api/events");
  const data = await res.json();

  eventsDiv.innerHTML = "";

  if (!data.length) {
    eventsDiv.innerHTML = "<p>No events available.</p>";
    return;
  }

  data.forEach((ev) => {
    const div = document.createElement("div");
    div.className = "card";

    const dateStr = new Date(ev.date).toLocaleString();

    div.innerHTML = `
      <h3>${ev.title}</h3>
      <p>${ev.description || ""}</p>
      <p><strong>Date:</strong> ${dateStr}</p>
      <p><strong>Venue:</strong> ${ev.venue || "-"}</p>
      <p><strong>Department:</strong> ${ev.department || "-"}</p>
      <button onclick="openForm('${ev._id}', '${ev.title.replace(/'/g, "\\'")}')">Register</button>
    `;
    eventsDiv.appendChild(div);
  });
}

function openForm(id, title) {
  activeEventId = id;
  eventTitleSpan.textContent = title;
  regForm.classList.remove("hidden");
}

function hideForm() {
  regForm.classList.add("hidden");
}

submitRegBtn.onclick = async () => {
  const payload = {
    studentName: document.getElementById("studentName").value,
    usn: document.getElementById("usn").value,
    department: document.getElementById("department").value,
    email: document.getElementById("email").value,
    phone: document.getElementById("phone").value,
  };

  if (!payload.studentName || !payload.usn) {
    alert("Name and USN are required");
    return;
  }

  await fetch(`/api/events/${activeEventId}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  alert("Registration successful!");
  hideForm();
};

loadEvents();

// Make hideForm global so HTML can call it
window.hideForm = hideForm;
