const sessionKey = "lmsSession";
let session = null;

try {
  session = JSON.parse(sessionStorage.getItem(sessionKey) || "null");
} catch (error) {
  sessionStorage.removeItem(sessionKey);
}

const studentName = document.getElementById("student-name");
const studentId = document.getElementById("student-id");
const studentEmail = document.getElementById("student-email");
const enrolledCourses = document.getElementById("enrolled-courses");
const availableCourses = document.getElementById("available-courses");
const dashboardMessage = document.getElementById("dashboard-message");
if (!session || session.role !== "student" || !session.user || !session.user._id) {
  sessionStorage.removeItem(sessionKey);
  window.location.replace("../login.html");
} else {
  showStudentInfo(session.user);
  loadDashboard(session.user._id);
}

document.getElementById("logout-button").addEventListener("click", function () {
  sessionStorage.removeItem(sessionKey);
  window.location.replace("../login.html");
});

function showStudentInfo(student) {
  studentName.textContent = student.name || "Student";
  studentId.textContent = student.id || "Student ID unavailable";
  studentEmail.textContent = student.email || "";
}

async function loadDashboard(id) {
  try {
    const enrollments = await getData("/api/students/" + encodeURIComponent(id) + "/enrollments");
    const courses = await getData("/api/courses");

    showEnrolledCourses(enrollments);
    showAvailableCourses(courses, enrollments, id);
  } catch (error) {
    enrolledCourses.innerHTML = `<p class="empty-state error-state">${error.message}</p>`;
    availableCourses.innerHTML = '<p class="empty-state error-state">Could not load the course list.</p>';
    document.getElementById("enrolled-count").textContent = "0";
    document.getElementById("completed-count").textContent = "0";
    document.getElementById("available-count").textContent = "0";
  }
}

async function getData(url, options) {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Could not load data");
  }

  return data;
}

function showEnrolledCourses(enrollments) {
  const validEnrollments = enrollments.filter(function (enrollment) {
    return enrollment.course;
  });
  const completedCount = validEnrollments.filter(function (enrollment) {
    return enrollment.status === "completed";
  }).length;

  document.getElementById("enrolled-count").textContent = validEnrollments.length;
  document.getElementById("completed-count").textContent = completedCount;
  document.getElementById("my-courses-label").textContent = courseLabel(validEnrollments.length);

  if (validEnrollments.length === 0) {
    enrolledCourses.innerHTML = '<div class="empty-state"><strong>No courses yet</strong><p>Choose a course below to get started.</p></div>';
    return;
  }

  enrolledCourses.innerHTML = validEnrollments.map(function (enrollment) {
    const course = enrollment.course;
    const grade = enrollment.grade === null || enrollment.grade === undefined
      ? "Not graded"
      : "Grade: " + enrollment.grade;

    return `<article class="course-card">
      <div class="course-card-top">
        <span class="course-code">${course.code}</span>
        <span class="status-pill">${enrollment.status || "enrolled"}</span>
      </div>
      <h3>${course.title}</h3>
      <p>Instructor: ${course.instructor || "Not assigned"}</p>
      <div class="course-card-bottom">
        <span>${Number(course.credits) || 0} credit hours</span>
        <span class="grade-value">${grade}</span>
      </div>
    </article>`;
  }).join("");
}

function showAvailableCourses(courses, enrollments, studentObjectId) {
  const enrolledCourseIds = enrollments.map(function (enrollment) {
    return enrollment.course ? enrollment.course._id : "";
  });
  const available = courses.filter(function (course) {
    return enrolledCourseIds.indexOf(course._id) === -1;
  });

  document.getElementById("available-count").textContent = available.length;
  document.getElementById("available-label").textContent = courseLabel(available.length);

  if (available.length === 0) {
    availableCourses.innerHTML = '<div class="empty-state"><strong>No available courses</strong><p>You are enrolled in every course.</p></div>';
    return;
  }

  availableCourses.innerHTML = available.map(function (course) {
    return `<article class="course-card">
      <div class="course-card-top">
        <span class="course-code">${course.code}</span>
        <span class="credit-tag">${Number(course.credits) || 0} credits</span>
      </div>
      <h3>${course.title}</h3>
      <p class="course-description">${course.description || ""}</p>
      <p>Instructor: ${course.instructor || "Not assigned"}</p>
      <button class="enroll-button" type="button" data-course-id="${course._id}">Enroll in course</button>
    </article>`;
  }).join("");

  availableCourses.querySelectorAll(".enroll-button").forEach(function (button) {
    button.addEventListener("click", function () {
      enrollInCourse(button, studentObjectId);
    });
  });
}

async function enrollInCourse(button, studentObjectId) {
  button.disabled = true;
  button.textContent = "Enrolling...";
  dashboardMessage.textContent = "";

  try {
    await getData("/api/enrollments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        student: studentObjectId,
        course: button.getAttribute("data-course-id"),
      }),
    });

    dashboardMessage.textContent = "You are enrolled successfully.";
    await loadDashboard(studentObjectId);
  } catch (error) {
    dashboardMessage.textContent = error.message;
    button.disabled = false;
    button.textContent = "Enroll in course";
  }
}

function courseLabel(count) {
  return count + (count === 1 ? " course" : " courses");
}

