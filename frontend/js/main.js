const page = document.documentElement;
const modeButton = document.querySelector(".mode-button");
const modeIcon = modeButton && modeButton.querySelector("i");

function updateModeIcon(darkMode) {
  if (!modeIcon) return;

  modeIcon.classList.toggle("fa-moon", !darkMode);
  modeIcon.classList.toggle("fa-sun", darkMode);
  modeButton.title = darkMode ? "Switch to light mode" : "Switch to dark mode";
}

// keep the selected theme between pages
const savedDarkMode = localStorage.getItem("theme") === "dark";
page.classList.toggle("dark", savedDarkMode);
updateModeIcon(savedDarkMode);

if (modeButton) {
  modeButton.addEventListener("click", () => {
    const darkMode = page.classList.toggle("dark");
    localStorage.setItem("theme", darkMode ? "dark" : "light");
    updateModeIcon(darkMode);
  });
}

const menuButton = document.querySelector(".menu-button");
const navigation = document.querySelector("#navigation");

if (menuButton && navigation) {
  function setMenu(open) {
    navigation.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
  }

  menuButton.addEventListener("click", () => {
    setMenu(!navigation.classList.contains("open"));
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navigation.classList.contains("open")) {
      setMenu(false);
      menuButton.focus();
    }
  });
}

const siteNav = document.querySelector(".site-nav");

if (siteNav) {
  function updateHeader() {
    siteNav.classList.toggle("scrolled", window.scrollY > 24);
  }

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
  window.addEventListener("pageshow", updateHeader);
}

const aboutTabs = [...document.querySelectorAll(".about-tabs button")];

function selectAboutTab(selectedTab) {
  aboutTabs.forEach((tab) => {
    const active = tab === selectedTab;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
  });
}

aboutTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectAboutTab(tab));
  tab.addEventListener("keydown", (event) => {
    let nextIndex;

    if (event.key === "ArrowRight") nextIndex = (index + 1) % aboutTabs.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + aboutTabs.length) % aboutTabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = aboutTabs.length - 1;
    if (nextIndex === undefined) return;

    event.preventDefault();
    const nextTab = aboutTabs[nextIndex];
    selectAboutTab(nextTab);
    nextTab.focus();
  });
});

const newsTopics = document.querySelector("#news-topics");

if (newsTopics) {
  const newsGrid = document.querySelector(".news-grid");

  newsTopics.addEventListener("change", () => {
    const selectedTopic = newsTopics.value;
    newsGrid.classList.toggle("filtered", selectedTopic !== "");
    newsGrid.querySelectorAll(".news-story").forEach((story) => {
      story.hidden = selectedTopic !== "" && story.dataset.topic !== selectedTopic;
    });
  });
}
