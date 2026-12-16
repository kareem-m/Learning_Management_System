// Same setting as courses.js
const API_URL = "/api";

const message = document.querySelector("#course-message");
const detail = document.querySelector("#course-detail");

const courseId = new URLSearchParams(location.search).get("id");

function showCourse(course) {
  document.title = `${course.title} | Alexandria University LMS`;
  document.querySelector("#course-code").textContent = course.code;
  document.querySelector("#course-title").textContent = course.title;
  document.querySelector("#course-description").textContent = course.description || "";
  document.querySelector("#course-instructor").textContent = course.instructor;
  document.querySelector("#course-credits").textContent = course.credits;

  message.textContent = "";
  detail.hidden = false;
}

async function loadCourse() {
  if (!courseId) {
    message.textContent = "No course was selected. Go back to all courses and choose one.";
    return;
  }

  try {
    const response = await fetch(`${API_URL}/courses/${encodeURIComponent(courseId)}`);

    if (response.status === 404 || response.status === 400) {
      message.textContent = "This course doesn't exist. It may have been deleted.";
      return;
    }
    if (!response.ok) throw new Error(`Server returned ${response.status}`);

    showCourse(await response.json());
  } catch (error) {
    message.textContent = "The course could not be loaded. Check that the server is running, then refresh the page.";
    console.error(error);
  }
}

loadCourse();
