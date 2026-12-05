// Dark Mode
let modeButton = document.querySelector(".modeButton");
modeButton.addEventListener("click", () => {
  if (modeButton.classList.contains("fa-moon")) {
    modeButton.classList.remove("fa-moon")
    modeButton.classList.add("fa-sun")
  } else {
    modeButton.classList.remove("fa-sun")
    modeButton.classList.add("fa-moon")
  }

  document.documentElement.classList.toggle("dark")
  
});

// Nav
let menu = document.querySelector("#menu");
let navLinks = document.querySelector(".mobileLinks");

menu.addEventListener("click", () => {
  navLinks.classList.toggle("active");
});