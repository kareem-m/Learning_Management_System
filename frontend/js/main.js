
const page = document.documentElement;
const modeButton = document.querySelector(".mode-button");
const modeIcon = modeButton && modeButton.querySelector("i");

function updateModeIcon(darkMode) {
  if (!modeIcon) return;

  modeIcon.classList.toggle("fa-moon", !darkMode);
  modeIcon.classList.toggle("fa-sun", darkMode);
  modeButton.title = darkMode ? "Switch to light mode" : "Switch to dark mode";
}

// Dark Mode
page.classList.toggle("dark", localStorage.getItem("theme") === "dark");

if (modeButton) {
  modeButton.addEventListener("click", () => {
    page.classList.toggle("dark");

    const theme = page.classList.contains("dark") ? "dark" : "light";
    localStorage.setItem("theme", theme);
  });
}

// Mobile Menu
const menuButton = document.querySelector(".menu-button");
const navigation = document.querySelector("#navigation");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    navigation.classList.toggle("open");
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("open");
    });
  });
}

// Navbar Scroll
const siteNav = document.querySelector(".site-nav");

window.addEventListener("scroll", () => {
  siteNav?.classList.toggle("scrolled", window.scrollY > 24);
});

// About Tabs
const aboutTabs = document.querySelectorAll(".about-tabs button");

aboutTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    aboutTabs.forEach((item) => {
      item.classList.remove("active");
      document.getElementById(item.dataset.target).hidden = true;
    });

    tab.classList.add("active");
    document.getElementById(tab.dataset.target).hidden = false;
  });
});

// News Filter
const newsTopics = document.querySelector("#news-topics");
const newsGrid = document.querySelector(".news-grid");

if (newsTopics && newsGrid) {
  newsTopics.addEventListener("change", () => {
    const selectedTopic = newsTopics.value;

    newsGrid.querySelectorAll(".news-story").forEach((story) => {
      story.hidden =
        selectedTopic !== "" && story.dataset.topic !== selectedTopic;
    });
  });
}
