// Portfolio — Thabit Algodai
// Language: Arabic (default, RTL) / English, with a full dictionary.
// Theme: light (default) / dark, persisted in localStorage.

const translations = {
  ar: {
    brand: "ثابت القدعي",
    nav_about: "عنّي",
    nav_skills: "مهاراتي",
    nav_projects: "مشاريعي",
    nav_goals: "أهدافي",
    nav_contact: "تواصل",
    theme_dark: "الوضع الداكن",
    theme_light: "الوضع الفاتح",
    hero_eyebrow: "مرحباً، أنا",
    hero_title: "مطور أندرويد عصامي من اليمن",
    hero_intro: "أبني تطبيقات أندرويد حقيقية تحل مشاكل واقعية، باستخدام Java و Kotlin و Firebase، وأتعلم باستمرار لأصل إلى جودة إنتاجية احترافية.",
    hero_cta_projects: "شاهد مشاريعي",
    about_title: "عنّي",
    about_p1: "أنا ثابت القدعي، مطور أندرويد عصامي من اليمن. تعلمت البرمجة بنفسي من خلال التوثيق والممارسة وبناء مشاريع حقيقية، وأحياناً أطوّر مباشرة من هاتفي.",
    about_p2: "أركز على بناء تطبيقات يستخدمها الناس فعلاً: تطبيقات حسابات ودفاتر، ولوحات تحكم، وواجهات برمجية، وبوتات ومواقع ويب. هدفي أن أبني تطبيقات بجودة إنتاجية وأن أعمل كمطور مستقل.",
    fact_location_label: "الموقع",
    fact_location: "اليمن",
    fact_focus_label: "التركيز",
    fact_focus: "تطبيقات أندرويد",
    fact_path_label: "المسار",
    fact_path: "تعلم ذاتي",
    skills_title: "مهاراتي",
    skills_languages: "لغات البرمجة",
    skills_android: "أندرويد والبيانات",
    skills_tools: "أدوات",
    projects_title: "مشاريعي",
    projects_intro: "ستة مشاريع مختارة، من تطبيقات أندرويد إلى واجهات برمجية وبوتات ومواقع ويب.",
    p1_title: "دفتر الحسابات / Hesabati",
    p1_desc: "تطبيق أندرويد لدفتر الحسابات مع قاعدة بيانات Firebase Realtime Database.",
    p2_title: "لوحة تحكم الأدمن",
    p2_desc: "لوحة تحكم كاملة بلغة Kotlin لتطبيق دفتر الحسابات.",
    p3_title: "Hesabati AI API",
    p3_desc: "واجهة برمجية بلغة TypeScript لدعم تطبيق دفتر الحسابات بالذكاء الاصطناعي.",
    p4_title: "SiteLinks",
    p4_desc: "موقع روابط بلغة TypeScript، يجمع روابطي في صفحة واحدة.",
    p5_title: "WazeefatyBot",
    p5_desc: "بوت تيليجرام بلغة Python للبحث عن الوظائف.",
    p6_title: "متجر التطبيقات",
    p6_desc: "مشروع ويب لمتجر تطبيقات، يعرض التطبيقات في واجهة منظمة.",
    project_repo: "عرض المستودع على GitHub",
    project_demo: "عرض حي",
    goals_title: "أهدافي وتركيزي الحالي",
    goal1: "بناء تطبيقات أندرويد بجودة إنتاجية.",
    goal2: "العمل كمطور مستقل (Freelance).",
    goal3: "تعلم معمارية أندرويد المتقدمة وتطوير محفظة أعمال مفتوحة المصدر.",
    goal4: "تحسين جودة الكود والأمان، مثل قواعد Firebase الآمنة.",
    contact_title: "تواصل معي",
    contact_intro: "أفضل طريقة للتواصل معي هي عبر GitHub أو LinkedIn.",
    footer_text: "صُنع بعناية بواسطة"
  },
  en: {
    brand: "Thabit Algodai",
    nav_about: "About",
    nav_skills: "Skills",
    nav_projects: "Projects",
    nav_goals: "Goals",
    nav_contact: "Contact",
    theme_dark: "Dark mode",
    theme_light: "Light mode",
    hero_eyebrow: "Hello, I am",
    hero_title: "Self-taught Android developer from Yemen",
    hero_intro: "I build real Android apps that solve real problems, using Java, Kotlin and Firebase, and I keep learning to reach professional, production-quality work.",
    hero_cta_projects: "View my projects",
    about_title: "About me",
    about_p1: "I am Thabit Algodai, a self-taught Android developer from Yemen. I learned programming on my own through documentation, practice and building real projects, sometimes developing directly from my phone.",
    about_p2: "I focus on building apps people actually use: accounts and book apps, admin panels, APIs, bots and websites. My goal is to build production-quality apps and work as a freelance developer.",
    fact_location_label: "Location",
    fact_location: "Yemen",
    fact_focus_label: "Focus",
    fact_focus: "Android apps",
    fact_path_label: "Path",
    fact_path: "Self-taught",
    skills_title: "My skills",
    skills_languages: "Programming languages",
    skills_android: "Android and data",
    skills_tools: "Tools",
    projects_title: "My projects",
    projects_intro: "Six selected projects, from Android apps to APIs, bots and websites.",
    p1_title: "Hesabati — Accounts Book",
    p1_desc: "An Android accounts book app with Firebase Realtime Database.",
    p2_title: "Admin Panel",
    p2_desc: "A complete admin panel in Kotlin for the accounts app.",
    p3_title: "Hesabati AI API",
    p3_desc: "A TypeScript API to support the accounts app with AI.",
    p4_title: "SiteLinks",
    p4_desc: "A TypeScript links website that brings my links together on one page.",
    p5_title: "WazeefatyBot",
    p5_desc: "A Python Telegram bot for searching jobs.",
    p6_title: "App Store",
    p6_desc: "A web app-store project that presents apps in an organised interface.",
    project_repo: "View repository on GitHub",
    project_demo: "Live demo",
    goals_title: "My goals and current focus",
    goal1: "Build production-quality Android apps.",
    goal2: "Work as a freelance developer.",
    goal3: "Learn advanced Android architecture and grow an open-source portfolio.",
    goal4: "Improve code quality and security, such as secure Firebase rules.",
    contact_title: "Contact me",
    contact_intro: "The best way to reach me is through GitHub or LinkedIn.",
    footer_text: "Carefully made by"
  }
};

const langToggle = document.getElementById("langToggle");
const themeToggle = document.getElementById("themeToggle");
const themeLabel = themeToggle ? themeToggle.querySelector("[data-i18n]") : null;

function currentTheme() {
  return document.documentElement.getAttribute("data-theme") || "light";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  try { localStorage.setItem("thabit-theme", theme); } catch (e) { /* storage unavailable */ }
  updateThemeLabel();
}

function updateThemeLabel() {
  if (!themeLabel) return;
  const lang = document.documentElement.lang || "ar";
  const dict = translations[lang] || translations.ar;
  themeLabel.textContent = currentTheme() === "dark" ? dict.theme_light : dict.theme_dark;
}

function applyLanguage(lang) {
  const dict = translations[lang] || translations.ar;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = lang === "ar"
    ? "Thabit Algodai | مطور أندرويد"
    : "Thabit Algodai | Android Developer";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key] !== undefined) el.textContent = dict[key];
  });
  if (langToggle) langToggle.textContent = lang === "ar" ? "English" : "العربية";
  try { localStorage.setItem("thabit-lang", lang); } catch (e) { /* storage unavailable */ }
  updateThemeLabel();
}

if (langToggle) {
  langToggle.addEventListener("click", () => {
    const next = (document.documentElement.lang || "ar") === "ar" ? "en" : "ar";
    applyLanguage(next);
  });
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    applyTheme(currentTheme() === "dark" ? "light" : "dark");
  });
}

// Restore saved preferences, defaulting to Arabic + light theme.
let savedLang = "ar";
let savedTheme = "light";
try {
  savedLang = localStorage.getItem("thabit-lang") || "ar";
  savedTheme = localStorage.getItem("thabit-theme") || "light";
} catch (e) { /* storage unavailable */ }

if (savedTheme !== "light" && savedTheme !== "dark") savedTheme = "light";
if (savedLang !== "ar" && savedLang !== "en") savedLang = "ar";

document.documentElement.setAttribute("data-theme", savedTheme);
applyLanguage(savedLang);
