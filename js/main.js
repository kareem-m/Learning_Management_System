let menu = document.querySelector("#menu");
let navLinks = document.querySelector(".mobileLinks");

menu.addEventListener("click", () => {
  navLinks.classList.toggle("active");
});