const page = document.documentElement;
const modeButton = document.querySelector(".mode-button");

// Dark Mode
function updateModeIcon(darkMode) {
  if (!modeButton) return;

  modeButton.classList.toggle("fa-moon", !darkMode);
  modeButton.classList.toggle("fa-sun", darkMode);
}

const savedDarkMode = localStorage.getItem("theme") === "dark";
page.classList.toggle("dark", savedDarkMode);
updateModeIcon(savedDarkMode);

if (modeButton) {
  function toggleTheme() {
    const darkMode = page.classList.toggle("dark");
    localStorage.setItem("theme", darkMode ? "dark" : "light");
    updateModeIcon(darkMode);
  }

  modeButton.addEventListener("click", toggleTheme);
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
