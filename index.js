// Personal Portfolio - JavaScript


// 1) Active link in the navbar while scrolling

const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-links a");

const sectionObserver = new IntersectionObserver(
  function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) {
        return;
      }

      const activeLink = document.querySelector(
        '.nav-links a[href="#' + entry.target.id + '"]'
      );

      // some sections (skills, statistics) have no link in the navbar
      if (!activeLink) {
        return;
      }

      navLinks.forEach(function (link) {
        link.classList.remove("active");
      });

      activeLink.classList.add("active");
    });
  },
  {
    rootMargin: "-20% 0px -60% 0px",
  }
);

sections.forEach(function (section) {
  sectionObserver.observe(section);
});


// 2) Dark and light theme switch

const themeToggle = document.getElementById("theme-toggle-button");

function updateThemeAria() {
  const isDark = document.documentElement.classList.contains("dark");
  themeToggle.setAttribute("aria-pressed", isDark);
}

updateThemeAria();

themeToggle.addEventListener("click", function () {
  // dark mode = class "dark" on the html tag, light mode = no class
  document.documentElement.classList.toggle("dark");
  updateThemeAria();
});



// 2.5) Mobile menu (hamburger)

const menuToggle = document.getElementById("menu-toggle");
const navMenu = document.getElementById("nav-menu");

function setMenu(open) {
  navMenu.classList.toggle("active", open);
  menuToggle.setAttribute("aria-expanded", open);
  menuToggle.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");

  const icon = menuToggle.querySelector("i");
  icon.classList.toggle("fa-bars", !open);
  icon.classList.toggle("fa-xmark", open);
}

menuToggle.addEventListener("click", function () {
  setMenu(!navMenu.classList.contains("active"));
});

// close the menu after choosing a link
navLinks.forEach(function (link) {
  link.addEventListener("click", function () {
    setMenu(false);
  });
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    setMenu(false);
  }
});

// close it if the screen becomes big again
window.addEventListener("resize", function () {
  if (window.innerWidth > 1024) {
    setMenu(false);
  }
});


// 3) Portfolio tabs (no Bootstrap)

const filterButtons = document.querySelectorAll(".portfolio-filter");
const portfolioItems = document.querySelectorAll(".portfolio-item");

const activeFilterClasses = [
  "bg-linear-to-r",
  "from-primary",
  "to-secondary",
  "text-white",
  "shadow-lg",
  "shadow-primary/50",
];

const normalFilterClasses = [
  "bg-white",
  "dark:bg-slate-800",
  "text-slate-600",
  "dark:text-slate-300",
  "border",
  "border-slate-300",
  "dark:border-slate-700",
];

function setActiveFilter(button) {
  filterButtons.forEach(function (btn) {
    btn.classList.remove(...activeFilterClasses);
    btn.classList.add(...normalFilterClasses);
    btn.classList.remove("active");
    btn.setAttribute("aria-pressed", "false");
  });

  button.classList.remove(...normalFilterClasses);
  button.classList.add(...activeFilterClasses);
  button.classList.add("active");
  button.setAttribute("aria-pressed", "true");
}

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    setActiveFilter(button);

    const filter = button.dataset.filter;

    portfolioItems.forEach(function (item) {
      if (filter === "all" || item.dataset.category === filter) {
        item.classList.remove("hidden");
      } else {
        item.classList.add("hidden");
      }
    });
  });
});


// 3.5) Testimonials carousel
// The cards move one at a time, so with 6 cards and 3 visible
// there are 4 positions (and the page has 4 indicator dots)

const carousel = document.getElementById("testimonials-carousel");
const cards = document.querySelectorAll(".testimonial-card");
const nextButton = document.getElementById("next-testimonial");
const prevButton = document.getElementById("prev-testimonial");
const dotsBox = document.querySelector(".carousel-indicator").parentElement;

const dotActiveClasses = ["bg-accent"];
const dotNormalClasses = ["bg-slate-400", "dark:bg-slate-600"];

let currentIndex = 0;
let autoplay = null;

// same breakpoints as the tailwind classes on the cards
function getCardsPerView() {
  if (window.innerWidth < 640) {
    return 1;
  }
  if (window.innerWidth < 1024) {
    return 2;
  }
  return 3;
}

function getMaxIndex() {
  return cards.length - getCardsPerView();
}

function buildDots() {
  dotsBox.innerHTML = "";

  for (let i = 0; i <= getMaxIndex(); i++) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className =
      "carousel-indicator w-3 h-3 rounded-full transition-all duration-300 hover:scale-125 cursor-pointer";
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", "التوصية " + (i + 1));

    dot.addEventListener("click", function () {
      goToCard(i);
      restartAutoplay();
    });

    dotsBox.appendChild(dot);
  }
}

function updateDots() {
  const dots = dotsBox.querySelectorAll(".carousel-indicator");

  dots.forEach(function (dot, i) {
    if (i === currentIndex) {
      dot.classList.remove(...dotNormalClasses);
      dot.classList.add(...dotActiveClasses);
      dot.setAttribute("aria-selected", "true");
    } else {
      dot.classList.remove(...dotActiveClasses);
      dot.classList.add(...dotNormalClasses);
      dot.setAttribute("aria-selected", "false");
    }
  });
}

function goToCard(index) {
  const maxIndex = getMaxIndex();

  if (index > maxIndex) {
    index = 0;
  }
  if (index < 0) {
    index = maxIndex;
  }

  currentIndex = index;

  // the page is rtl, so moving to the next card means a positive translate
  const cardWidth = 100 / getCardsPerView();
  carousel.style.transform = "translateX(" + currentIndex * cardWidth + "%)";

  updateDots();
}

function startAutoplay() {
  autoplay = setInterval(function () {
    goToCard(currentIndex + 1);
  }, 4000);
}

function stopAutoplay() {
  clearInterval(autoplay);
}

function restartAutoplay() {
  stopAutoplay();
  startAutoplay();
}

nextButton.addEventListener("click", function () {
  goToCard(currentIndex + 1);
  restartAutoplay();
});

prevButton.addEventListener("click", function () {
  goToCard(currentIndex - 1);
  restartAutoplay();
});

carousel.addEventListener("mouseenter", stopAutoplay);
carousel.addEventListener("mouseleave", startAutoplay);

window.addEventListener("resize", function () {
  buildDots();
  goToCard(0);
});

buildDots();
goToCard(0);
startAutoplay();


// 4) Settings sidebar (colors and fonts)

const settingsToggle = document.getElementById("settings-toggle");
const settingsSidebar = document.getElementById("settings-sidebar");
const closeSettings = document.getElementById("close-settings");
const resetSettings = document.getElementById("reset-settings");
const colorsGrid = document.getElementById("theme-colors-grid");
const fontOptions = document.querySelectorAll(".font-option");

const colorThemes = [
  { name: "بنفسجي", primary: "#6366f1", secondary: "#8b5cf6", accent: "#a855f7" },
  { name: "أزرق", primary: "#3b82f6", secondary: "#6366f1", accent: "#0ea5e9" },
  { name: "أخضر", primary: "#10b981", secondary: "#059669", accent: "#34d399" },
  { name: "وردي", primary: "#ec4899", secondary: "#f43f5e", accent: "#a855f7" },
  { name: "برتقالي", primary: "#f97316", secondary: "#ef4444", accent: "#fb923c" },
  { name: "فيروزي", primary: "#06b6d4", secondary: "#0891b2", accent: "#22d3ee" },
  { name: "أحمر", primary: "#ef4444", secondary: "#dc2626", accent: "#f97316" },
  { name: "ذهبي", primary: "#eab308", secondary: "#f59e0b", accent: "#f97316" },
];

const defaultFont = "tajawal";

function openSidebar() {
  settingsSidebar.classList.remove("translate-x-full");
  settingsSidebar.setAttribute("aria-hidden", "false");
  settingsToggle.setAttribute("aria-expanded", "true");
}

function closeSidebar() {
  settingsSidebar.classList.add("translate-x-full");
  settingsSidebar.setAttribute("aria-hidden", "true");
  settingsToggle.setAttribute("aria-expanded", "false");
}

function isSidebarOpen() {
  return !settingsSidebar.classList.contains("translate-x-full");
}

settingsToggle.addEventListener("click", function () {
  if (isSidebarOpen()) {
    closeSidebar();
  } else {
    openSidebar();
  }
});

closeSettings.addEventListener("click", closeSidebar);

// close when clicking outside the sidebar
document.addEventListener("click", function (event) {
  const clickedOutside =
    !settingsSidebar.contains(event.target) &&
    !settingsToggle.contains(event.target);

  if (isSidebarOpen() && clickedOutside) {
    closeSidebar();
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && isSidebarOpen()) {
    closeSidebar();
  }
});

// colors
function clearSelectedColor() {
  colorsGrid.querySelectorAll(".color-swatch").forEach(function (swatch) {
    swatch.classList.remove("selected");
  });
}

colorThemes.forEach(function (theme) {
  const swatch = document.createElement("button");
  swatch.type = "button";
  swatch.className = "color-swatch";
  swatch.title = theme.name;
  swatch.setAttribute("aria-label", "لون " + theme.name);
  swatch.style.background =
    "linear-gradient(135deg, " + theme.primary + ", " + theme.secondary + ")";

  swatch.addEventListener("click", function () {
    const root = document.documentElement;
    root.style.setProperty("--color-primary", theme.primary);
    root.style.setProperty("--color-secondary", theme.secondary);
    root.style.setProperty("--color-accent", theme.accent);

    clearSelectedColor();
    swatch.classList.add("selected");
  });

  colorsGrid.appendChild(swatch);
});

// fonts
function setFont(font) {
  document.body.classList.remove("font-tajawal", "font-cairo", "font-alexandria");
  document.body.classList.add("font-" + font);

  fontOptions.forEach(function (option) {
    const isSelected = option.dataset.font === font;
    option.classList.toggle("active", isSelected);
    option.setAttribute("aria-checked", isSelected);
  });
}

fontOptions.forEach(function (option) {
  option.addEventListener("click", function () {
    setFont(option.dataset.font);
  });
});

setFont(defaultFont);

// reset everything back to the default look
resetSettings.addEventListener("click", function () {
  const root = document.documentElement;
  root.style.removeProperty("--color-primary");
  root.style.removeProperty("--color-secondary");
  root.style.removeProperty("--color-accent");

  clearSelectedColor();
  setFont(defaultFont);
});


// 5) Scroll to top button

const scrollTopButton = document.getElementById("scroll-to-top");

window.addEventListener("scroll", function () {
  if (window.scrollY > 400) {
    scrollTopButton.classList.remove("opacity-0", "invisible");
    scrollTopButton.classList.add("opacity-100", "visible");
  } else {
    scrollTopButton.classList.remove("opacity-100", "visible");
    scrollTopButton.classList.add("opacity-0", "invisible");
  }
});

scrollTopButton.addEventListener("click", function () {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
});


// 6) Custom select boxes in the contact form

const customSelects = document.querySelectorAll(".custom-select");

function closeSelect(select) {
  select.nextElementSibling.classList.add("hidden");
  select.setAttribute("aria-expanded", "false");
  select.querySelector(".fa-chevron-down").classList.remove("chevron-open");
}

customSelects.forEach(function (select) {
  const optionsBox = select.nextElementSibling;
  const selectedText = select.querySelector(".selected-text");

  select.addEventListener("click", function (event) {
    event.stopPropagation();

    const wasOpen = !optionsBox.classList.contains("hidden");

    customSelects.forEach(closeSelect);

    if (!wasOpen) {
      optionsBox.classList.remove("hidden");
      select.setAttribute("aria-expanded", "true");
      select.querySelector(".fa-chevron-down").classList.add("chevron-open");
    }
  });

  optionsBox.querySelectorAll(".custom-option").forEach(function (option) {
    option.addEventListener("click", function (event) {
      event.stopPropagation();

      selectedText.textContent = option.dataset.value;
      selectedText.classList.remove("text-slate-500", "dark:text-slate-400");
      selectedText.classList.add("text-slate-800", "dark:text-white");

      closeSelect(select);
    });
  });
});

document.addEventListener("click", function () {
  customSelects.forEach(closeSelect);
});


// 7) Contact form (opens the email app with the message filled in)

const contactForm = document.getElementById("contact-form");
const formMessage = document.getElementById("form-message");

// remember the first text of each select box so we can put it back
contactForm.querySelectorAll(".custom-select .selected-text").forEach(function (text) {
  text.dataset.placeholder = text.textContent;
});

contactForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = document.getElementById("full-name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const details = document.getElementById("project-details").value.trim();

  // the custom selects keep their value in the text span
  const typeSelect = contactForm.querySelector('[data-name="project-type"] .selected-text');
  const budgetSelect = contactForm.querySelector('[data-name="budget"] .selected-text');
  const projectType = typeSelect.classList.contains("text-slate-800") ? typeSelect.textContent : "-";
  const budget = budgetSelect.classList.contains("text-slate-800") ? budgetSelect.textContent : "-";

  const subject = "رسالة من الموقع - " + name;
  const body =
    "الاسم: " + name + "\n" +
    "البريد: " + email + "\n" +
    "الهاتف: " + (phone || "-") + "\n" +
    "نوع المشروع: " + projectType + "\n" +
    "الميزانية: " + budget + "\n\n" +
    details;

  window.location.href =
    "mailto:roaaelnaggar59@gmail.com" +
    "?subject=" + encodeURIComponent(subject) +
    "&body=" + encodeURIComponent(body);

  formMessage.textContent = "تم فتح تطبيق الإيميل عندك، ابعتي الرسالة من هناك.";
  formMessage.classList.remove("hidden");
  contactForm.reset();

  // put the select boxes back to their first text
  contactForm.querySelectorAll(".custom-select .selected-text").forEach(function (text) {
    text.textContent = text.dataset.placeholder;
    text.classList.remove("text-slate-800", "dark:text-white");
    text.classList.add("text-slate-500", "dark:text-slate-400");
  });
});
