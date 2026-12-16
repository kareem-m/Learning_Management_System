const sessionKey = "lmsSession";
let session;
let courses = [];
let selectedCourse = null;

try {
  session = JSON.parse(sessionStorage.getItem(sessionKey) || "null");
} catch {
  session = null;
}

if (!session?.user?._id || session.role !== "instructor") {
  sessionStorage.removeItem(sessionKey);
  window.location.replace("../login.html");
} else {
  document.getElementById("instructor-name").textContent = session.user.name || "Instructor";
  document.getElementById("instructor-email").textContent = session.user.email || "";
  loadCourses();
}

document.getElementById("logout-button").addEventListener("click", () => {
  sessionStorage.removeItem(sessionKey);
  window.location.replace("../login.html");
});

document.getElementById("instructor-courses").addEventListener("click", (event) => {
  const button = event.target.closest("[data-course-id]");
  if (!button) return;
  selectedCourse = courses.find((course) => course._id === button.dataset.courseId);
  loadRoster();
});

document.getElementById("course-roster").addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button || !selectedCourse) return;
  const enrollmentId = button.dataset.enrollmentId;
  const row = button.closest(".roster-row");

  if (button.dataset.action === "grade") {
    const grade = row.querySelector("input[name=grade]").value;
    await changeEnrollment(`/api/instructors/${session.user._id}/enrollments/${enrollmentId}/grade`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ grade }),
    }, "Grade saved.");
  }

  if (button.dataset.action === "remove" && window.confirm("Remove this student from the course?")) {
    await changeEnrollment(`/api/instructors/${session.user._id}/enrollments/${enrollmentId}`, { method: "DELETE" }, "Student removed from course.");
  }
});

async function loadCourses() {
  try {
    courses = await request(`/api/instructors/${session.user._id}/courses`);
    document.getElementById("instructor-course-count").textContent = `${courses.length} courses`;
    document.getElementById("instructor-courses").innerHTML = courses.length
      ? courses.map((course) => `<article class="course-card instructor-course-card">
          <span class="course-code">${course.code}</span>
          <h3>${course.title}</h3>
          <p>${Number(course.credits) || 0} credit hours</p>
          <button class="enroll-button" type="button" data-course-id="${course._id}">View students</button>
        </article>`).join("")
      : '<p class="empty-state">No courses are assigned to you yet.</p>';
  } catch (error) {
    showMessage(error.message);
  }
}

async function loadRoster() {
  const section = document.getElementById("roster-section");
  const roster = document.getElementById("course-roster");
  section.hidden = false;
  document.getElementById("roster-title").textContent = `${selectedCourse.title} students`;
  roster.innerHTML = '<p class="loading-state">Loading students...</p>';

  try {
    const enrollments = await request(`/api/instructors/${session.user._id}/courses/${selectedCourse._id}/enrollments`);
    document.getElementById("roster-count").textContent = `${enrollments.length} students`;
    roster.innerHTML = enrollments.length ? enrollments.map((enrollment) => `
      <article class="roster-row" data-enrollment-id="${enrollment._id}">
        <div class="roster-student">
          <strong>${enrollment.student.name}</strong>
          <span>${enrollment.student.id} · ${enrollment.student.email}</span>
        </div>
        <span class="status-pill">${enrollment.status}</span>
        <label>Grade <input name="grade" type="number" min="0" max="100" value="${enrollment.grade ?? ""}" placeholder="0–100"></label>
        <button class="small-action" type="button" data-action="grade" data-enrollment-id="${enrollment._id}">Save grade</button>
        <button class="small-action remove-action" type="button" data-action="remove" data-enrollment-id="${enrollment._id}">Remove student</button>
      </article>`).join("") : '<p class="empty-state">No students are enrolled in this course.</p>';
  } catch (error) {
    roster.innerHTML = `<p class="empty-state error-state">${error.message}</p>`;
  }
}

async function changeEnrollment(url, options, successMessage) {
  try {
    await request(url, options);
    showMessage(successMessage);
    await loadRoster();
  } catch (error) {
    showMessage(error.message);
  }
}

async function request(url, options) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Request failed.");
  return data;
}

function showMessage(message) {
  document.getElementById("instructor-message").textContent = message;
}
