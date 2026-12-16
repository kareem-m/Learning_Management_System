
const loginForm = document.getElementById("login-form");
const loginNote = document.getElementById("login-note");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  loginNote.textContent = "Signing in...";

  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Invalid email or password");
    }

    sessionStorage.setItem("lmsSession", JSON.stringify({
      role: data.role,
      user: data.user,
    }));

    if (data.role === "student") {
      window.location.href = "dashboard/student.html";
    } else if (data.role === "instructor") {
      window.location.href = "dashboard/instructor.html";
    } else if (data.role === "admin") {
      window.location.href = "dashboard/admin.html";
    } else {
      throw new Error("Invalid account role");
    }
  } catch (error) {
    loginNote.textContent = error.message;
  }
});
