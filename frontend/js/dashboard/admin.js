const sessionKey = "lmsSession";
const session = JSON.parse(sessionStorage.getItem(sessionKey) || "null");

if (!session || !session.user || !session.user._id || session.role !== "admin") {
  sessionStorage.removeItem(sessionKey);
  window.location.replace("../login.html");
} else {
  document.getElementById("admin-name").textContent = session.user.name || "Admin";
  document.getElementById("admin-email").textContent = session.user.email || "";
  loadDashboard();
}

document.getElementById("logout-button").addEventListener("click", function () {
  sessionStorage.removeItem(sessionKey);
  window.location.replace("../login.html");
});

let allStudents = [];
let allInstructors = [];
let allCourses = [];

async function loadDashboard() {
  try {
    const [studentsRes, instructorsRes, coursesRes] = await Promise.all([
      fetch("/api/students"),
      fetch("/api/instructors"),
      fetch("/api/courses"),
    ]);

    const studentsData = await studentsRes.json();
    const instructorsData = await instructorsRes.json();
    const coursesData = await coursesRes.json();

    if (!studentsRes.ok) {
      throw new Error(studentsData.message || "Could not load students.");
    }
    if (!instructorsRes.ok) {
      throw new Error(instructorsData.message || "Could not load instructors.");
    }
    if (!coursesRes.ok) {
      throw new Error(coursesData.message || "Could not load courses.");
    }

    allStudents = studentsData;
    allInstructors = instructorsData;
    allCourses = coursesData;

    updateDepartmentFilter();
    renderStudents();
    renderInstructors();
    renderCourses();
    updateInstructorDropdown();
  } catch (error) {
    document.getElementById("admin-message").textContent = error.message;
  }
}

function updateDepartmentFilter() {
  const filter = document.getElementById("student-department-filter");
  const currentValue = filter.value;
  const departments = [...new Set(allStudents.map((s) => s.department).filter(Boolean))].sort();

  filter.disabled = departments.length === 0;
  filter.innerHTML = `<option value="">All departments</option>`;

  departments.forEach((dept) => {
    filter.innerHTML += `<option value="${dept}">${dept}</option>`;
  });

  if (departments.includes(currentValue)) {
    filter.value = currentValue;
  }
}

function renderStudents() {
  const tbody = document.getElementById("students-table-body");
  const selectedDept = document.getElementById("student-department-filter").value;

  const list = selectedDept
    ? allStudents.filter((s) => s.department === selectedDept)
    : allStudents;

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td class="table-empty" colspan="7">No students found.</td></tr>`;
    return;
  }

  tbody.innerHTML = list
    .map(
      (s) => `
      <tr>
        <td>${s.id ?? "—"}</td>
        <td>${s.name ?? "—"}</td>
        <td>${s.email ?? "—"}</td>
        <td>${s.department ?? "—"}</td>
        <td>Level ${s.level ?? "—"}</td>
        <td>${s.phoneNumber ?? "—"}</td>
        <td>
          <button class="delete-button" type="button" data-delete-type="student" data-record-id="${s._id}" data-record-name="${s.name}">
            Delete
          </button>
        </td>
      </tr>
    `
    )
    .join("");
}

function renderInstructors() {
  const tbody = document.getElementById("instructors-table-body");

  if (allInstructors.length === 0) {
    tbody.innerHTML = `<tr><td class="table-empty" colspan="5">No instructors found.</td></tr>`;
    return;
  }

  tbody.innerHTML = allInstructors
    .map(
      (ins) => `
      <tr>
        <td>${ins.id ?? "—"}</td>
        <td>${ins.name ?? "—"}</td>
        <td>${ins.email ?? "—"}</td>
        <td>${ins.phoneNumber ?? "—"}</td>
        <td>
          <button class="delete-button" type="button" data-delete-type="instructor" data-record-id="${ins._id}" data-record-name="${ins.name}">
            Delete
          </button>
        </td>
      </tr>
    `
    )
    .join("");
}

function renderCourses() {
  const tbody = document.getElementById("courses-table-body");
  const sorted = [...allCourses].sort((a, b) => a.title.localeCompare(b.title));

  if (sorted.length === 0) {
    tbody.innerHTML = `<tr><td class="table-empty" colspan="5">No courses found.</td></tr>`;
    return;
  }

  tbody.innerHTML = sorted
    .map(
      (course) => `
      <tr>
        <td>${course.code ?? "—"}</td>
        <td>${course.title ?? "—"}</td>
        <td>${course.instructor || "Unassigned"}</td>
        <td>${course.credits ?? "—"}</td>
        <td>
          <button class="delete-button" type="button" data-delete-type="course" data-record-id="${course._id}" data-record-name="${course.title}">
            Delete
          </button>
        </td>
      </tr>
    `
    )
    .join("");
}

function updateInstructorDropdown() {
  const select = document.getElementById("course-instructor");
  select.disabled = false;
  select.innerHTML = `<option value="">Choose an instructor</option>`;

  allInstructors.forEach((ins) => {
    select.innerHTML += `<option value="${ins._id}">${ins.name}</option>`;
  });
}

document.getElementById("student-form").addEventListener("submit", async function (event) {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget));
  data.level = Number(data.level);

  try {
    const response = await fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Could not create student.");
    }

    event.currentTarget.reset();
    document.getElementById("admin-message").textContent = "Student created successfully.";
    await loadDashboard();
  } catch (error) {
    document.getElementById("admin-message").textContent = error.message;
  }
});

document.getElementById("instructor-form").addEventListener("submit", async function (event) {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget));

  try {
    const response = await fetch("/api/instructors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Could not create instructor.");
    }

    event.currentTarget.reset();
    document.getElementById("admin-message").textContent = "Instructor created successfully.";
    await loadDashboard();
  } catch (error) {
    document.getElementById("admin-message").textContent = error.message;
  }
});

document.getElementById("course-form").addEventListener("submit", async function (event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form));
  data.credits = Number(data.credits);

  try {
    const response = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Could not create course.");
    }

    form.reset();
    document.getElementById("admin-message").textContent = "Course created and instructor assigned.";
    await loadDashboard();
  } catch (error) {
    document.getElementById("admin-message").textContent = error.message;
  }
});

document.getElementById("student-department-filter").addEventListener("change", renderStudents);

document.getElementById("record-tables").addEventListener("click", async function (event) {
  const button = event.target.closest("button[data-delete-type]");
  if (!button) return;

  const { deleteType, recordId, recordName } = button.dataset;

  const confirmMessages = {
    student: `Delete student ${recordName}? Their course enrollments will also be deleted.`,
    instructor: `Delete instructor ${recordName}? Their courses will remain but become unassigned.`,
    course: `Delete course ${recordName}? All enrollments for this course will also be deleted.`,
  };

  const endpoints = {
    student: "/api/students",
    instructor: "/api/instructors",
    course: "/api/courses",
  };

  if (!confirm(confirmMessages[deleteType])) return;

  button.disabled = true;

  try {
    const response = await fetch(`${endpoints[deleteType]}/${encodeURIComponent(recordId)}`, {
      method: "DELETE",
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Could not delete record.");
    }

    document.getElementById("admin-message").textContent = result.message || "Deleted successfully.";
    await loadDashboard();
  } catch (error) {
    document.getElementById("admin-message").textContent = error.message;
  } finally {
    button.disabled = false;
  }
});