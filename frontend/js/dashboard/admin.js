const sessionKey = "lmsSession";
let session;
const records = {
  students: [],
  instructors: [],
  courses: [],
};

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
  loadDashboardData();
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

document.getElementById("student-department-filter").addEventListener("change", renderStudents);
document.getElementById("record-tables").addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-delete-type]");
  if (!button) return;

  const { deleteType, recordId, recordName } = button.dataset;
  const confirmations = {
    student: `Delete student ${recordName}? Their course enrollments will also be deleted.`,
    instructor: `Delete instructor ${recordName}? Their courses will remain but become unassigned.`,
    course: `Delete course ${recordName}? All enrollments for this course will also be deleted.`,
  };
  if (!window.confirm(confirmations[deleteType])) return;

  const endpoint = {
    student: "/api/students",
    instructor: "/api/instructors",
    course: "/api/courses",
  }[deleteType];

  button.disabled = true;
  try {
    const result = await request(`${endpoint}/${encodeURIComponent(recordId)}`, { method: "DELETE" });
    const errors = await loadDashboardData();
    document.getElementById("admin-message").textContent = [result.message, ...errors].filter(Boolean).join(" ");
  } catch (error) {
    document.getElementById("admin-message").textContent = error.message;
  } finally {
    button.disabled = false;
  }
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
    const errors = await loadDashboardData();
    message.textContent = [successMessage, ...errors].join(" ");
  } catch (error) {
    message.textContent = error.message;
  }
}

async function loadDashboardData() {
  const results = await Promise.allSettled([
    request("/api/students"),
    request("/api/instructors"),
    request("/api/courses"),
  ]);
  const errors = [];
  const tableConfigs = [
    { key: "students", result: results[0], bodyId: "students-table-body", colspan: 7 },
    { key: "instructors", result: results[1], bodyId: "instructors-table-body", colspan: 5 },
    { key: "courses", result: results[2], bodyId: "courses-table-body", colspan: 5 },
  ];

  tableConfigs.forEach(({ key, result, bodyId, colspan }) => {
    const tbody = document.getElementById(bodyId);
    if (result.status === "fulfilled") {
      records[key] = result.value;
    } else {
      records[key] = [];
      errors.push(`Could not load ${key}: ${result.reason.message}`);
      renderTableError(tbody, result.reason.message, colspan);
    }
  });

  updateDepartmentFilter();
  if (results[0].status === "fulfilled") renderStudents();
  if (results[1].status === "fulfilled") {
    renderInstructors();
    updateInstructorOptions();
  } else {
    const select = document.getElementById("course-instructor");
    select.disabled = true;
    select.replaceChildren(new Option("Could not load instructors", ""));
  }
  if (results[2].status === "fulfilled") renderCourses();

  return errors;
}

function updateDepartmentFilter() {
  const filter = document.getElementById("student-department-filter");
  const selectedDepartment = filter.value;
  const departments = [...new Set(records.students.map((student) => student.department).filter(Boolean))]
    .sort((first, second) => first.localeCompare(second));

  filter.disabled = records.students.length === 0;
  filter.replaceChildren(new Option("All departments", ""));
  departments.forEach((department) => {
    filter.add(new Option(department, department));
  });
  filter.value = departments.includes(selectedDepartment) ? selectedDepartment : "";
}

function renderStudents() {
  const department = document.getElementById("student-department-filter").value;
  const students = department
    ? records.students.filter((student) => student.department === department)
    : records.students;

  renderTable(
    document.getElementById("students-table-body"),
    students,
    [
      (student) => student.id,
      (student) => student.name,
      (student) => student.email,
      (student) => student.department,
      (student) => `Level ${student.level}`,
      (student) => student.phoneNumber,
    ],
    department ? "No students found in this department." : "No students found.",
    "student",
    (student) => student.name,
  );
}

function renderInstructors() {
  renderTable(
    document.getElementById("instructors-table-body"),
    records.instructors,
    [
      (instructor) => instructor.id,
      (instructor) => instructor.name,
      (instructor) => instructor.email,
      (instructor) => instructor.phoneNumber,
    ],
    "No instructors found.",
    "instructor",
    (instructor) => instructor.name,
  );
}

function renderCourses() {
  const courses = [...records.courses].sort((first, second) => first.title.localeCompare(second.title));
  renderTable(
    document.getElementById("courses-table-body"),
    courses,
    [
      (course) => course.code,
      (course) => course.title,
      (course) => course.instructor || "Unassigned",
      (course) => course.credits,
    ],
    "No courses found.",
    "course",
    (course) => course.title,
  );
}

function renderTable(tbody, rows, columns, emptyMessage, type, getName) {
  if (!rows.length) {
    tbody.innerHTML = `<tr><td class="table-empty" colspan="${columns.length + 1}">${escapeHtml(emptyMessage)}</td></tr>`;
    return;
  }

  tbody.innerHTML = rows.map((record) => `
    <tr>
      ${columns.map((getValue) => `<td>${escapeHtml(getValue(record) ?? "—")}</td>`).join("")}
      <td><button class="delete-button" type="button" data-delete-type="${type}" data-record-id="${escapeHtml(record._id)}" data-record-name="${escapeHtml(getName(record))}">Delete</button></td>
    </tr>`).join("");
}

function renderTableError(tbody, message, colspan) {
  tbody.innerHTML = `<tr><td class="table-empty" colspan="${colspan}">Could not load records: ${escapeHtml(message)}</td></tr>`;
}

function updateInstructorOptions() {
  const select = document.getElementById("course-instructor");
  select.disabled = false;
  select.replaceChildren(new Option("Choose an instructor", ""));
  records.instructors.forEach((instructor) => {
    select.add(new Option(instructor.name, instructor._id));
  });
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function request(url, options) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Request failed.");
  return data;
}
