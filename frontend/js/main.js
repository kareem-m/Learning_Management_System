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

// Navbar Scroll & Mobile Menu
const siteNav = document.querySelector("nav");
const menuButton = document.querySelector(".menu-button");
const navigation = document.querySelector("#navigation");

if (menuButton && navigation) {
  const menuIcon = menuButton.querySelector("i");

  function setMenuState(isOpen) {
    navigation.classList.toggle("open", isOpen);
    siteNav?.classList.toggle("menu-open", isOpen);
    menuButton.setAttribute("aria-expanded", String(isOpen));

    if (menuIcon) {
      menuIcon.classList.toggle("fa-bars", !isOpen);
      menuIcon.classList.toggle("fa-xmark", isOpen);
    }
  }

  menuButton.addEventListener("click", () => {
    setMenuState(!navigation.classList.contains("open"));
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuState(false));
  });

  document.addEventListener("click", (e) => {
    if (navigation.classList.contains("open") && siteNav && !siteNav.contains(e.target)) {
      setMenuState(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navigation.classList.contains("open")) {
      setMenuState(false);
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 920 && navigation.classList.contains("open")) {
      setMenuState(false);
    }
  });
}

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

// Featured courses on landing (from API)
const landingCourses = document.getElementById("landing-courses");

if (landingCourses) {
  fetch("/api/courses")
    .then((res) => res.json())
    .then((courses) => {
      landingCourses.innerHTML = courses.slice(0, 6).map((course) => `
        <a href="course-details.html?id=${encodeURIComponent(course._id)}">
          <span class="resource-icon">
            <i class="fa-solid fa-book-open"></i>
          </span>
          <div>
            <h3>${course.title}</h3>
            <p>${course.code} · ${course.instructor} · ${course.credits} credit hours</p>
          </div>
          <span class="resource-arrow">↗</span>
        </a>
      `).join("");
    })
    .catch(() => {
      const msg = document.getElementById("landing-courses-message");
      if (msg) msg.textContent = "Courses could not be loaded.";
    });
}
