// Same setting as courses.js
const API_URL = "/api";

const message = document.querySelector("#course-message");
const detail = document.querySelector("#course-detail");
const enrollSection = document.querySelector("#enroll");
const form = document.querySelector("#enroll-form");
const statusText = document.querySelector("#enroll-status");
const submitButton = form.querySelector("button[type='submit']");

const courseId = new URLSearchParams(location.search).get("id");

function showCourse(course) {
  document.title = `${course.title} | Alexandria University LMS`;
  document.querySelector("#course-code").textContent = course.code;
  document.querySelector("#course-title").textContent = course.title;
  document.querySelector("#course-description").textContent = course.description || "";
  document.querySelector("#course-instructor").textContent = course.instructor;
  document.querySelector("#course-category").textContent = course.category;
  document.querySelector("#course-credits").textContent = course.credits;

  const image = document.querySelector("#course-image");
  image.src = course.image;
  image.alt = course.title;

  message.textContent = "";
  detail.hidden = false;
  enrollSection.hidden = false;
}

async function loadCourse() {
  if (!courseId) {
    message.textContent = "No course was selected. Go back to all courses and choose one.";
    return;
  }

  try {
    const response = await fetch(`${API_URL}/courses/${encodeURIComponent(courseId)}`);

    if (response.status === 404 || response.status === 400) {
      message.textContent = "This course doesn’t exist. It may have been deleted.";
      return;
    }
    if (!response.ok) throw new Error(`Server returned ${response.status}`);

    showCourse(await response.json());
  } catch (error) {
    message.textContent = "The course could not be loaded. Check that the server is running, then refresh the page.";
    console.error(error);
  }
}

function checkForm() {
  let valid = true;
  form.querySelectorAll("input, select").forEach((field) => {
    const fieldValid = field.value.trim() !== "" && field.checkValidity();
    field.setAttribute("aria-invalid", String(!fieldValid));
    if (!fieldValid) valid = false;
  });
  return valid;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  statusText.classList.remove("error");

  if (!checkForm()) {
    statusText.textContent = "Fill in every field with a valid value.";
    statusText.classList.add("error");
    return;
  }

  const enrollment = Object.fromEntries(new FormData(form));
  enrollment.course = courseId;

  submitButton.disabled = true;
  statusText.textContent = "Enrolling…";

  try {
    const response = await fetch(`${API_URL}/enrollments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enrollment),
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok) throw new Error(result.message || `Server returned ${response.status}`);

    form.reset();
    form.querySelectorAll("[aria-invalid]").forEach((field) => field.removeAttribute("aria-invalid"));
    statusText.textContent = "Enrolled. You’re now registered in this course.";
  } catch (error) {
    statusText.textContent = `Enrollment failed: ${error.message}`;
    statusText.classList.add("error");
  } finally {
    submitButton.disabled = false;
  }
});

loadCourse();
