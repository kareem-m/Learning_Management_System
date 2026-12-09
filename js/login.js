const loginForm = document.querySelector("#login-form");
const loginNote = document.querySelector("#login-note");

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  loginForm.reset();
  loginNote.textContent = "Sign-in is unavailable while the student portal is under development.";
});
