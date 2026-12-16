// Same server as the frontend: "/api". If you open the page with Live Server
// on another port, change this to "http://localhost:3000/api".
const API_URL = "/api";

const grid = document.querySelector("#course-grid");
const message = document.querySelector("#courses-message");
const count = document.querySelector("#courses-count");
const searchInput = document.querySelector("#course-search");

let courses = [];

function escapeHTML(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function getCourses() {
  const response = await fetch(`${API_URL}/courses`);
  if (!response.ok) throw new Error(`Server returned ${response.status}`);
  return response.json();
}

function renderCourses() {
  const search = searchInput.value.trim().toLowerCase();
  const shown = courses.filter((course) =>
    `${course.title} ${course.code}`.toLowerCase().includes(search)
  );

  grid.innerHTML = shown.map((course) => `
    <a class="course-card" href="course-details.html?id=${encodeURIComponent(course._id)}">
      <img src="${escapeHTML(course.image)}" alt="" width="512" height="341" loading="lazy">
      <div class="course-card-body">
        <p class="course-code">${escapeHTML(course.code)}</p>
        <h2>${escapeHTML(course.title)}</h2>
        <p class="course-meta">
          <span><i class="fa-solid fa-chalkboard-user" aria-hidden="true"></i>${escapeHTML(course.instructor)}</span>
          <span><i class="fa-solid fa-award" aria-hidden="true"></i>${escapeHTML(course.credits)} credit hours</span>
        </p>
      </div>
    </a>
  `).join("");

  count.textContent = `${shown.length} ${shown.length === 1 ? "course" : "courses"}`;
  message.textContent = shown.length === 0
    ? "No courses match your search. Try another title or code."
    : "";
}

async function loadCourses() {
  message.textContent = "Loading courses…";
  grid.innerHTML = "";
  try {
    courses = await getCourses();
    renderCourses();
  } catch (error) {
    count.textContent = "";
    message.textContent = "Courses could not be loaded. Check that the server is running, then refresh the page.";
    console.error(error);
  }
}

searchInput.addEventListener("input", renderCourses);

loadCourses();
