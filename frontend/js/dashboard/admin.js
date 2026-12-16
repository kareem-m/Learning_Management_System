const sessionKey = "lmsSession";
let session;

try {
  session = JSON.parse(sessionStorage.getItem(sessionKey) || "null");
} catch {
  session = null;
}

if (!session?.user?._id || session.role !== "admin") {
  sessionStorage.removeItem(sessionKey);
  window.location.replace("../login.html");
} else {
  document.getElementById("admin-name").textContent = session.user.name || "Admin";
  document.getElementById("admin-email").textContent = session.user.email || "";
  loadInstructors();
}

document.getElementById("logout-button").addEventListener("click", () => {
  sessionStorage.removeItem(sessionKey);
  window.location.replace("../login.html");
});

document.getElementById("student-form").addEventListener("submit", (event) => {
  submitForm(event, "/api/students", "Student created successfully.", (data) => ({
    ...data,
    level: Number(data.level),
  }));
});

document.getElementById("instructor-form").addEventListener("submit", (event) => {
  submitForm(event, "/api/instructors", "Instructor created successfully.");
});

document.getElementById("course-form").addEventListener("submit", async (event) => {
  const form = event.currentTarget;
  const instructorSelect = form.elements.instructorId;
  const selected = instructorSelect.options[instructorSelect.selectedIndex];
  await submitForm(event, "/api/courses", "Course created and instructor assigned.", (data) => ({
    ...data,
    credits: Number(data.credits),
    instructor: selected.textContent,
    instructorId: data.instructorId,
  }));
});

async function submitForm(event, url, successMessage, transform = (data) => data) {
  event.preventDefault();
  const form = event.currentTarget;
  const values = Object.fromEntries(new FormData(form));
  const message = document.getElementById("admin-message");

  try {
    await request(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(transform(values)),
    });
    form.reset();
    message.textContent = successMessage;
  } catch (error) {
    message.textContent = error.message;
  }
}

async function loadInstructors() {
  const select = document.getElementById("course-instructor");
  try {
    const instructors = await request("/api/instructors");
    select.innerHTML = '<option value="">Choose an instructor</option>' + instructors.map((instructor) =>
      `<option value="${instructor._id}">${instructor.name}</option>`,
    ).join("");
  } catch (error) {
    select.innerHTML = '<option value="">Could not load instructors</option>';
    document.getElementById("admin-message").textContent = error.message;
  }
}

async function request(url, options) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Request failed.");
  return data;
}
