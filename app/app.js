const STORAGE_KEY = "yang-cheng-diary-v1";
const ANDROID_LOCAL = "file:";
const PREVIEW_MODE =
  ["127.0.0.1", "localhost"].includes(location.hostname) &&
  new URLSearchParams(location.search).has("preview");
const MEDIA_DB_NAME = "yang-cheng-diary-media";
const MEDIA_STORE = "media";
const mediaUrlCache = new Map();

const ICONS = {
  home: `
    <path d="M4 10.7 12 4.2l8 6.5v8.1a1.2 1.2 0 0 1-1.2 1.2H5.2A1.2 1.2 0 0 1 4 18.8v-8.1Z"/>
    <path d="M9.2 20v-5.5h5.6V20"/>`,
  time: `
    <circle cx="12" cy="12" r="8.2"/>
    <path d="M12 7.5v5l3.1 1.8"/>
    <path d="M5.4 5.6 3.8 7.2M18.6 5.6l1.6 1.6"/>`,
  add: `
    <path d="M12 5v14M5 12h14"/>
    <circle cx="12" cy="12" r="9" opacity=".18"/>`,
  plan: `
    <rect x="4" y="5.5" width="16" height="14" rx="3"/>
    <path d="M8 3.8v3.4M16 3.8v3.4M4 9.3h16"/>
    <path d="m8.2 14.2 1.5 1.5 3.1-3.2"/>`,
  us: `
    <circle cx="9.1" cy="9" r="3.1"/>
    <circle cx="16.2" cy="10.2" r="2.5"/>
    <path d="M3.8 19c.5-3.1 2.6-5 5.5-5s5 1.9 5.5 5"/>
    <path d="M14.5 14.4c2.7-.4 4.8 1.2 5.6 3.7"/>`,
  search: `
    <circle cx="10.7" cy="10.7" r="6.2"/>
    <path d="m15.4 15.4 4 4"/>`,
  bell: `
    <path d="M6.6 9.8c0-3.1 2.2-5.3 5.4-5.3s5.4 2.2 5.4 5.3v4.1l1.5 2.2H5.1l1.5-2.2V9.8Z"/>
    <path d="M9.8 19c.5.9 1.2 1.3 2.2 1.3s1.7-.4 2.2-1.3"/>`,
  heart: `
    <path d="M20 8.8c0 5-8 10-8 10s-8-5-8-10A4.2 4.2 0 0 1 12 6a4.2 4.2 0 0 1 8 2.8Z"/>`,
  poke: `
    <path d="M9.1 18.5c-2.7-2.1-4.4-4.2-4.4-6.4a2.8 2.8 0 0 1 5-1.5 2.8 2.8 0 0 1 5 1.5c0 2.2-1.7 4.3-4.4 6.4l-.6.5-.6-.5Z"/>
    <path d="M18.2 3.8v3.4M16.5 5.5h3.4M5 5l1 1M4 8h1.5"/>`,
  question: `
    <path d="M8.2 9.1a4 4 0 1 1 5.4 3.7c-1 .4-1.6 1-1.6 2.1v.4"/>
    <path d="M12 18.8h.01"/>
    <circle cx="12" cy="12" r="9" opacity=".15"/>`,
  calendar: `
    <rect x="3.8" y="5.5" width="16.4" height="14.2" rx="3"/>
    <path d="M7.8 3.8v3.4M16.2 3.8v3.4M3.8 9.4h16.4"/>
    <path d="M8 13h.01M12 13h.01M16 13h.01M8 16.5h.01M12 16.5h.01"/>`,
  drop: `
    <path d="M12 3.4c2.4 3.2 5.6 6.3 5.6 10a5.6 5.6 0 1 1-11.2 0c0-3.7 3.2-6.8 5.6-10Z"/>
    <path d="M9.4 14.2c.2 1.4 1.1 2.3 2.5 2.7"/>`,
  chevron: `<path d="m9 5.5 6.5 6.5L9 18.5"/>`,
  more: `
    <circle cx="5" cy="12" r="1.2" fill="currentColor" stroke="none"/>
    <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>
    <circle cx="19" cy="12" r="1.2" fill="currentColor" stroke="none"/>`,
  camera: `
    <path d="M4.5 8.5h3l1.4-2h6.2l1.4 2h3A1.5 1.5 0 0 1 21 10v7.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5V10a1.5 1.5 0 0 1 1.5-1.5Z"/>
    <circle cx="12" cy="13.3" r="3.2"/>`,
  image: `
    <rect x="3.5" y="4.5" width="17" height="15" rx="3"/>
    <circle cx="9" cy="9.5" r="1.5"/>
    <path d="m5.5 17 4.6-4.5 3.2 3 2.4-2.2 2.8 3.7"/>`,
  palette: `
    <path d="M12 3.5a8.5 8.5 0 0 0 0 17h1.1a1.9 1.9 0 0 0 1.5-3.1 1.9 1.9 0 0 1 1.5-3.1h1.3a3.1 3.1 0 0 0 3.1-3.1A7.7 7.7 0 0 0 12 3.5Z"/>
    <circle cx="8.2" cy="9" r=".9" fill="currentColor" stroke="none"/>
    <circle cx="12" cy="7.3" r=".9" fill="currentColor" stroke="none"/>
    <circle cx="15.8" cy="9.2" r=".9" fill="currentColor" stroke="none"/>`,
  share: `
    <circle cx="6" cy="12" r="2.3"/>
    <circle cx="17.5" cy="6.5" r="2.3"/>
    <circle cx="17.5" cy="17.5" r="2.3"/>
    <path d="m8.1 10.9 7.2-3.3M8.1 13.1l7.2 3.3"/>`,
  edit: `
    <path d="m5 16.8-.8 3 3-.8L18.4 7.8a2.1 2.1 0 0 0-3-3L5 16.8Z"/>
    <path d="m13.9 6.1 4 4"/>`,
  trash: `
    <path d="M5 7h14M9 7V4.5h6V7M7 7l.8 12h8.4L17 7"/>
    <path d="M10 10.5v5M14 10.5v5"/>`,
  close: `<path d="m6 6 12 12M18 6 6 18"/>`,
  play: `<path d="m9 6.7 8 5.3-8 5.3V6.7Z"/>`,
};

const DOCK_ITEMS = [
  { key: "home", label: "首页", screen: "home", icon: "home" },
  { key: "time", label: "时光", screen: "timeline", icon: "time" },
  { key: "add", label: "记录", screen: "new", icon: "add" },
  { key: "plan", label: "计划", screen: "plans", icon: "plan" },
  { key: "us", label: "我们", screen: "us", icon: "us" },
];

const MAIN_SCREENS = new Set([
  "home",
  "timeline",
  "calendar",
  "anniversaries",
  "plans",
  "us",
  "appearance",
]);

const SCREEN_DOCK = {
  home: 0,
  timeline: 1,
  calendar: 1,
  anniversaries: 3,
  plans: 3,
  us: 4,
  appearance: 4,
  new: 2,
};

const DAILY_QUESTIONS = [
  "如果今天可以立刻见到对方，你最想一起做什么？",
  "哪一件很小的事，让你觉得被认真爱着？",
  "最近一次偷偷想起对方，是在做什么的时候？",
  "如果给今天起一个名字，会叫什么？",
  "下一次见面，最想先分享什么？",
  "你希望对方最近少一点什么烦恼？",
];

const MOODS = ["开心", "平静", "想她", "累"];
const RECORD_COLORS = ["sky", "rose", "blue"];
const RECORD_TAGS = ["约会", "吃饭", "旅行", "想你了", "日常"];
const SYMPTOMS = ["腹痛", "腰酸", "疲惫", "情绪低", "头痛"];

const now = new Date();
const todayIso = toIso(now);

let state = loadState();
let ui = {
  selectedRecordId: state.records[0]?.id || null,
  calendarDate: new Date(now.getFullYear(), now.getMonth(), 1),
  selectedCalendarDate: todayIso,
  dailyIndex: 0,
  authMode: "create",
  otpSent: false,
  otpPhone: "",
  otpCooldown: 0,
  otpSending: false,
  otpError: "",
  photoMedia: null,
  photoPreviewUrl: "",
  recordDraft: null,
  editingPeriodId: null,
  searchQuery: "",
  navStack: [],
  sheet: null,
};

const screenRoot = document.getElementById("screen");
const dockRoot = document.getElementById("dock");
const appFrame = document.querySelector(".app-frame");
const backgroundPhoto = document.getElementById("background-photo");
const photoPicker = document.getElementById("photo-picker");
const backgroundPicker = document.getElementById("background-picker");
const toastEl = document.getElementById("toast");

function toIso(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDate(value) {
  const [year, month, day] = String(value).split("-").map(Number);
  return new Date(year, month - 1, day);
}

function addDays(value, amount) {
  const date = value instanceof Date ? new Date(value) : parseDate(value);
  date.setDate(date.getDate() + amount);
  return date;
}

function diffDays(from, to) {
  const start = new Date(from);
  const end = new Date(to);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  return Math.round((end - start) / 86400000);
}

function cnDate(value, options = {}) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "long",
    day: "numeric",
    ...options,
  }).format(value instanceof Date ? value : parseDate(value));
}

function cnLongDate(value) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(value instanceof Date ? value : parseDate(value));
}

function weekday(value) {
  return new Intl.DateTimeFormat("zh-CN", { weekday: "short" }).format(
    value instanceof Date ? value : parseDate(value),
  );
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function avatarText(value) {
  return Array.from(String(value || "·").trim())[0] || "·";
}

function pluralDays(value) {
  return `${Math.abs(value)} 天`;
}

function createInitialState() {
  const recordDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return {
    version: 1,
    onboarded: false,
    screen: "welcome",
    profile: {
      accountId: "",
      spaceId: "",
      me: "羊子",
      partner: "橙子",
      phone: "",
      partnerPhone: "",
      startDate: "2024-03-01",
      inviteCode: "",
    },
    records: [
      {
        id: "record-1",
        date: toIso(recordDate),
        title: "周五的晚风",
        text: "下班后一起吃热汤面，外套上都是冬天的味道。你说今天的风很像我们第一次散步那晚，于是把它也放进时光里。",
        mood: "开心",
        tag: "日常",
        color: "blue",
        photo: "",
        private: false,
        likes: 12,
        comments: [
          { author: "橙子", text: "下次还要一起。今天先把外套借你。" },
          { author: "羊子", text: "已经放进“想再吃一次”的清单了。" },
        ],
      },
      {
        id: "record-2",
        date: toIso(addDays(recordDate, -2)),
        title: "把周末留给彼此",
        text: "想去逛的新展已经放进愿望清单，想慢慢走，不赶时间。",
        mood: "平静",
        tag: "计划",
        color: "rose",
        photo: "",
        private: false,
        likes: 8,
        comments: [],
      },
      {
        id: "record-3",
        date: "2025-07-18",
        title: "第一次一起看海",
        text: "风很大，但我们没有松开手。",
        mood: "开心",
        tag: "旅行",
        color: "sky",
        photo: "",
        private: false,
        likes: 31,
        comments: [{ author: "橙子", text: "明年再去一次，还是这里。" }],
      },
    ],
    anniversaries: [
      {
        id: "ann-1",
        title: "相识纪念日",
        date: "2024-12-18",
        repeat: "yearly",
        note: "准备一件小事，也认真吃一顿饭。",
      },
      {
        id: "ann-2",
        title: "橙子的生日",
        date: "2026-01-23",
        repeat: "yearly",
        note: "提前准备礼物和一张手写卡片。",
      },
      {
        id: "ann-3",
        title: "第一次一起旅行",
        date: "2025-02-08",
        repeat: "yearly",
        note: "翻一遍照片，再做一次当时的计划。",
      },
    ],
    dailyAnswers: {},
    plans: [
      {
        id: "wish-1",
        title: "一起去海边看日出",
        date: "2026-12-28",
        budget: "1200",
        progress: 2,
        total: 5,
        note: "不想赶行程，只想一起等天亮，然后慢慢吃一顿早餐。",
        tasks: [
          { done: true, text: "确认海边民宿", owner: "橙子" },
          { done: true, text: "查好日出时间", owner: "羊子" },
          { done: false, text: "准备一壶热咖啡", owner: "一起" },
          { done: false, text: "写一张旅途明信片", owner: "橙子" },
          { done: false, text: "选一首路上放的歌", owner: "一起" },
        ],
      },
    ],
    period: {
      lastStart: "2026-11-17",
      cycleLength: 28,
      periodLength: 5,
      shareWithPartner: true,
      symptoms: ["腹痛"],
      records: [
        {
          id: "period-seed-1",
          start: "2026-11-17",
          end: "2026-11-21",
          note: "腹痛，前两天比较明显",
        },
      ],
      care: [
        { done: true, text: "准备一杯热的红糖水" },
        { done: false, text: "把暖宝宝放进她的包里" },
        { done: false, text: "今天少安排一点需要走动的事" },
      ],
    },
    settings: {
      partnerUpdates: true,
      dailyQuestion: true,
      anniversaries: true,
      periodCare: true,
      quietStart: "23:00",
      quietEnd: "08:00",
      lockScreenHide: true,
      appLock: true,
      privateByDefault: false,
      theme: "porcelain",
      backgroundMediaId: "",
      backgroundUrl: "",
      backgroundBlur: 16,
    },
    anniversaryChecklist: [
      { done: true, text: "订好那家想去的餐厅", owner: "羊子" },
      { done: false, text: "准备一张手写卡片", owner: "橙子" },
      { done: false, text: "选一首当晚要放的歌", owner: "一起" },
    ],
  };
}

function loadState() {
  const initial = createInitialState();
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!stored) return initial;
    return {
      ...initial,
      ...stored,
      profile: { ...initial.profile, ...(stored.profile || {}) },
      period: { ...initial.period, ...(stored.period || {}) },
      settings: { ...initial.settings, ...(stored.settings || {}) },
    };
  } catch {
    return initial;
  }
}

function saveState(options = {}) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  if (options.skipSync || !state.profile.spaceId || !hasAuthenticatedSession()) return;
  if (!CoupleApi.isConfigured()) return;
  clearTimeout(saveState.syncTimer);
  saveState.syncTimer = setTimeout(() => {
    CoupleApi.updateSpace({
      state,
      profile: state.profile,
      updatedAt: new Date().toISOString(),
    }).catch(() => {});
  }, 650);
}

function hasAuthenticatedSession() {
  if (PREVIEW_MODE) return true;
  try {
    return Boolean(CoupleApi.session()?.token);
  } catch {
    return false;
  }
}

function openMediaDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(MEDIA_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(MEDIA_STORE)) {
        db.createObjectStore(MEDIA_STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveMediaBlob(blob, kind, name = "") {
  const db = await openMediaDB();
  const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  await new Promise((resolve, reject) => {
    const transaction = db.transaction(MEDIA_STORE, "readwrite");
    transaction.objectStore(MEDIA_STORE).put({
      id,
      blob,
      kind,
      name,
      createdAt: new Date().toISOString(),
    });
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
  });
  db.close();
  const media = { id, kind };
  if (CoupleApi.isConfigured() && state.profile.spaceId) {
    try {
      const remote = await CoupleApi.uploadMedia(blob, kind, name);
      media.remoteId = remote.id;
      media.remoteUrl = remote.url;
    } catch {
      // Keep the local copy if cloud upload is temporarily unavailable.
    }
  }
  return media;
}

async function getMediaBlob(id) {
  if (!id) return null;
  const db = await openMediaDB();
  const record = await new Promise((resolve, reject) => {
    const transaction = db.transaction(MEDIA_STORE, "readonly");
    const request = transaction.objectStore(MEDIA_STORE).get(id);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
  db.close();
  return record?.blob || null;
}

async function mediaUrl(id) {
  if (!id) return "";
  if (mediaUrlCache.has(id)) return mediaUrlCache.get(id);
  const blob = await getMediaBlob(id);
  if (!blob) return "";
  const url = URL.createObjectURL(blob);
  mediaUrlCache.set(id, url);
  return url;
}

function normalizedRemoteMediaUrl(value) {
  const raw = String(value || "");
  if (!raw) return "";
  try {
    const parsed = new URL(raw, location.href);
    if (parsed.hostname.endsWith(".workers.dev")) {
      const apiBase = String(window.YANGCHENG_CONFIG?.apiBase || "").replace(/\/$/, "");
      if (apiBase) return `${apiBase}${parsed.pathname}${parsed.search}`;
    }
  } catch {
    return raw;
  }
  return raw;
}

function recordMediaMarkup(record, className = "", controls = false) {
  const remoteUrl = normalizedRemoteMediaUrl(record?.mediaUrl);
  if (record?.mediaId) {
    if (record.mediaType === "video") {
      return `<video class="${className}" data-media-id="${escapeHtml(record.mediaId)}"
        data-fallback-src="${escapeHtml(remoteUrl)}"
        ${controls ? "controls" : "autoplay muted loop"} playsinline preload="metadata"></video>`;
    }
    return `<img class="${className}" data-media-id="${escapeHtml(record.mediaId)}"
      data-fallback-src="${escapeHtml(remoteUrl)}" alt="" />`;
  }
  if (remoteUrl) {
    if (record.mediaType === "video") {
      return `<video class="${className}" src="${escapeHtml(remoteUrl)}"
        ${controls ? "controls" : "autoplay muted loop"} playsinline preload="metadata"></video>`;
    }
    return `<img class="${className}" src="${escapeHtml(remoteUrl)}" alt="" />`;
  }
  if (record?.photo) {
    return `<img class="${className}" src="${escapeHtml(record.photo)}" alt="" />`;
  }
  return "";
}

async function hydrateMediaElements() {
  const elements = document.querySelectorAll("[data-media-id]");
  for (const element of elements) {
    const url =
      (await mediaUrl(element.dataset.mediaId)) ||
      normalizedRemoteMediaUrl(element.dataset.fallbackSrc);
    if (!url) continue;
    if (element.hasAttribute("data-background-preview")) {
      element.style.backgroundImage = `url("${url}")`;
      continue;
    }
    element.src = url;
    if (element.tagName === "VIDEO") element.load();
  }
}

async function applyTheme() {
  const theme = state.settings.theme || "porcelain";
  appFrame.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme === "dusk" ? "dark" : "light";
  backgroundPhoto.style.setProperty(
    "--background-blur",
    `${Number(state.settings.backgroundBlur || 0)}px`,
  );
  if (!state.settings.backgroundMediaId) {
    if (state.settings.backgroundUrl) {
      const imageUrl = normalizedRemoteMediaUrl(state.settings.backgroundUrl);
      backgroundPhoto.style.backgroundImage = `url("${imageUrl}")`;
      backgroundPhoto.dataset.hasImage = "true";
      return;
    }
    backgroundPhoto.style.backgroundImage = "";
    backgroundPhoto.dataset.hasImage = "false";
    return;
  }
  const localUrl = await mediaUrl(state.settings.backgroundMediaId);
  const imageUrl =
    localUrl || normalizedRemoteMediaUrl(state.settings.backgroundUrl);
  backgroundPhoto.style.backgroundImage = imageUrl ? `url("${imageUrl}")` : "";
  backgroundPhoto.dataset.hasImage = imageUrl ? "true" : "false";
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toastEl.classList.remove("show"), 1800);
}

function iconMarkup(name, className = "") {
  const glyph = ICONS[name] || ICONS.heart;
  return `<svg class="ui-icon ${className}" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.7" stroke-linecap="round"
    stroke-linejoin="round" aria-hidden="true">${glyph}</svg>`;
}

function brandLogoMarkup(className = "brand-logo") {
  return `<svg class="${className}" viewBox="0 0 128 128" fill="none" aria-hidden="true">
    <rect x="4" y="4" width="120" height="120" rx="34" fill="#FFFEFB"/>
    <rect x="5" y="5" width="118" height="118" rx="33" stroke="#FFFFFF" stroke-opacity=".92"/>
    <path d="M30 73.5C30 53.3 45.3 37 64.5 37C81.6 37 94.5 49.4 95.6 65.9C96.3 76.6 91.5 86.4 83.4 92.3C76.4 97.5 67.3 99.4 58.3 97.1C41.9 93 30 84.3 30 73.5Z" fill="#C87360"/>
    <path d="M51.5 32.8C67.8 23.3 88.4 28.6 97.8 44.7C105.7 58.2 103.6 75.2 93.1 86.4C85.1 95.1 73.5 98.7 62.1 97.3C78.5 92.4 90.1 78.5 91.4 62.6C92.4 50.2 85.5 38.7 74.1 33.8C66.3 30.5 58.6 30.4 51.5 32.8Z" fill="#718D7F"/>
    <path d="M48.5 42.5C58 37.9 69.5 40.1 77.2 47.6M40.2 74.2C45.3 84.4 55.3 91.1 66.8 92.4" stroke="#FFFFFF" stroke-opacity=".42" stroke-width="3" stroke-linecap="round"/>
    <path d="M98 28L100.3 34.8L107 37L100.3 39.2L98 46L95.7 39.2L89 37L95.7 34.8L98 28Z" fill="#FFF9EC"/>
    <circle cx="35" cy="34" r="3.5" fill="#FFFDF8" fill-opacity=".92"/>
  </svg>`;
}

function backButton(target = "home") {
  return `<button class="icon-button" data-action="navigate" data-target="${target}" aria-label="返回">
    ${iconMarkup("chevron", "back-chevron")}
  </button>`;
}

function pageHead(title, target = "home", subtitle = "") {
  return `<header class="page-head">
    ${backButton(target)}
    <div style="flex:1;text-align:center">
      <div style="font-size:13px;font-weight:600">${escapeHtml(title)}</div>
      ${subtitle ? `<div class="faint" style="font-size:9px;margin-top:2px">${escapeHtml(subtitle)}</div>` : ""}
    </div>
    <button class="icon-button" data-action="open-page-menu" data-screen="${state.screen}" aria-label="更多">${iconMarkup("more")}</button>
  </header>`;
}

function render() {
  const publicScreens = new Set(["welcome", "login"]);
  if (!hasAuthenticatedSession() && !publicScreens.has(state.screen)) {
    state.screen = "login";
  }
  if (!state.onboarded) {
    state.screen =
      state.screen === "welcome" || !state.screen ? "welcome" : state.screen;
  }

  let html = "";
  switch (state.screen) {
    case "welcome":
      html = welcomeView();
      break;
    case "login":
      html = loginView();
      break;
    case "setup":
      html = setupView();
      break;
    case "invite":
      html = inviteView();
      break;
    case "new":
      html = newRecordView();
      break;
    case "detail":
      html = detailView();
      break;
    case "daily":
      html = dailyView();
      break;
    case "anniversaries":
      html = anniversariesView();
      break;
    case "plans":
      html = plansView();
      break;
    case "wish":
      html = wishView();
      break;
    case "period":
      html = periodView();
      break;
    case "notifications":
      html = notificationsView();
      break;
    case "privacy":
      html = privacyView();
      break;
    case "search":
      html = searchView();
      break;
    case "calendar":
      html = calendarView();
      break;
    case "timeline":
      html = timelineView();
      break;
    case "us":
      html = usView();
      break;
    case "appearance":
      html = appearanceView();
      break;
    case "home":
    default:
      html = homeView();
      break;
  }

  screenRoot.className = `screen ${MAIN_SCREENS.has(state.screen) ? "" : "no-dock"} ${
    publicScreens.has(state.screen) ? "auth-screen" : ""
  }`;
  screenRoot.innerHTML = `<div class="view">${html}</div>`;
  applyTheme();
  renderDock();
  bindDynamicUI();
  hydrateMediaElements();
}

function welcomeView() {
  return `<section class="welcome">
    <div class="brand-mark">
      ${brandLogoMarkup()}
    </div>
    <p class="eyebrow surface-kicker">只属于两个人的日常空间</p>
    <h1>羊子和橙子的日记</h1>
    <p class="welcome-subtitle">把今天、喜欢和计划，安静地留给我们。</p>
    <div class="feature-pills">
      <span class="pill">日常记录</span>
      <span class="pill">共同计划</span>
      <span class="pill">两人私密</span>
    </div>
    <div class="stack">
      <button class="button full" data-action="navigate" data-target="login">手机号登录 / 注册</button>
      <p class="faint" style="text-align:center;font-size:10px;margin:0">
        手机验证 · 双人绑定 · 私密空间
      </p>
    </div>
  </section>`;
}

function loginView() {
  const joining = ui.authMode === "join";
  const cooldown = ui.otpCooldown > 0;
  const otpBusy = cooldown || ui.otpSending;
  const otpMessage = ui.otpSending
    ? "正在连接短信服务，请稍候…"
    : ui.otpError ||
      (ui.otpSent ? `验证码已发送至 ${ui.otpPhone}` : "验证码会发送到你填写的手机号");
  return `${pageHead("登录", "welcome")}
  <div class="view">
    <p class="eyebrow">安全验证</p>
    <h1 class="page-title">${joining ? "加入你们的空间" : "创建我们的空间"}</h1>
    <p class="muted login-lead">
      手机号是你们共同空间的唯一身份凭证。验证码验证成功后，记录才会与该空间绑定。
    </p>
    <div class="segmented auth-mode-switch">
      <button type="button" data-action="auth-mode" data-mode="create" class="${joining ? "" : "active"}">第一次使用</button>
      <button type="button" data-action="auth-mode" data-mode="join" class="${joining ? "active" : ""}">使用邀请码加入</button>
    </div>
    <form id="login-form" class="glass-card form-card stack" style="margin-top:24px">
      <div class="field">
        <label for="phone">手机号</label>
        <input id="phone" name="phone" class="input" inputmode="tel" autocomplete="tel"
          value="${escapeHtml(state.profile.phone || "")}" placeholder="请输入 11 位手机号" required />
      </div>
      ${joining ? `<div class="field">
        <label for="invite-code">伴侣邀请码</label>
        <input id="invite-code" name="inviteCode" class="input invite-code-input"
          maxlength="12" placeholder="输入她发给你的 8 位邀请码" required />
      </div>` : ""}
      <div class="field">
        <label for="code">验证码</label>
        <div class="otp-row">
          <input id="code" name="code" class="input" inputmode="numeric"
            autocomplete="one-time-code" maxlength="6" placeholder="6 位短信验证码" required />
          <button class="button otp-send-button ${otpBusy ? "disabled" : ""} ${
            ui.otpSending ? "sending" : ""
          }" type="button" data-action="send-code" ${otpBusy ? "disabled" : ""}>
            ${
              ui.otpSending
                ? "发送中…"
                : cooldown
                  ? `${ui.otpCooldown}s 后重发`
                  : ui.otpError
                    ? "重新发送"
                    : "发送验证码"
            }
          </button>
        </div>
      </div>
      <div id="otp-status" class="otp-status ${
        ui.otpSending || ui.otpSent || ui.otpError ? "show" : ""
      } ${ui.otpError ? "error" : ""}" aria-live="polite">
        ${escapeHtml(otpMessage)}
      </div>
      <button class="button full" type="submit">${joining ? "验证并加入空间" : "验证并继续"}</button>
      <p class="login-security-note">
        仅用于账号验证与情侣空间绑定，不会公开你的手机号。
      </p>
    </form>
  </div>`;
}

function setupView() {
  return `${pageHead("建立共同空间", "login")}
  <div class="view">
    <p class="eyebrow">STEP 1 / 2</p>
    <h1 class="page-title">给彼此一个称呼</h1>
    <p class="muted" style="font-size:14px;line-height:1.65">
      先写下你们的名字和故事开始的那一天。之后会生成一枚邀请码，她验证手机号后即可加入。
    </p>
    <form id="setup-form" class="glass-card form-card stack" style="margin-top:20px">
      <div class="profile-grid">
        <div class="field">
          <label for="me-name">我的名字</label>
          <input id="me-name" name="me" class="input" value="${escapeHtml(state.profile.me)}" />
        </div>
        <div class="field">
          <label for="partner-name">她的名字</label>
          <input id="partner-name" name="partner" class="input" value="${escapeHtml(state.profile.partner)}" />
        </div>
      </div>
      <div class="field">
        <label for="start-date">在一起的日子</label>
        <input id="start-date" name="startDate" class="input" type="date" value="${escapeHtml(state.profile.startDate)}" />
      </div>
      <button class="button full" type="submit">创建空间并生成邀请码</button>
    </form>
  </div>`;
}

function inviteView() {
  return `${pageHead("邀请", "setup")}
  <div class="view">
    <p class="eyebrow">STEP 2 / 2</p>
    <h1 class="page-title">把邀请码发给她</h1>
    <p class="muted" style="font-size:14px;line-height:1.65">
      她打开 App 后选择“使用邀请码加入”，验证自己的手机号并输入下方邀请码，就会进入同一个空间。
    </p>
    <div class="glass-card form-card stack invite-card" style="margin-top:20px;text-align:center">
      ${brandLogoMarkup("brand-logo invite-brand-logo")}
      <div class="eyebrow">你们的专属邀请码</div>
      <div class="invite-code-display">
        ${escapeHtml(state.profile.inviteCode)}
      </div>
      <div class="invite-actions">
        <button class="button secondary" type="button" data-action="copy-invite">复制邀请码</button>
        <button class="button" type="button" data-action="share-invite">分享给她</button>
      </div>
      <button class="button full" data-action="complete-onboarding">进入我们的空间</button>
    </div>
    <div class="invite-steps glass-card">
      <span><b>1</b>她下载并打开同一个 App</span>
      <span><b>2</b>选择“使用邀请码加入”并完成手机号验证</span>
      <span><b>3</b>输入邀请码后，你们会看到同一份记录</span>
    </div>
  </div>`;
}

function relationshipDays() {
  return Math.max(0, diffDays(parseDate(state.profile.startDate), new Date()));
}

function renderDock() {
  if (!MAIN_SCREENS.has(state.screen)) {
    dockRoot.hidden = true;
    dockRoot.innerHTML = "";
    return;
  }
  dockRoot.hidden = false;
  const active = SCREEN_DOCK[state.screen] ?? 0;
  dockRoot.style.setProperty("--dock-index", active);
  dockRoot.innerHTML = `
    <div class="dock-brand">
      ${brandLogoMarkup("brand-logo brand-logo-compact")}
      <span class="dock-brand-copy">
        <strong>羊橙日记</strong>
        <small>Our private space</small>
      </span>
    </div>
    <div class="dock-indicator" aria-hidden="true"></div>
    <div class="dock-items">
      ${DOCK_ITEMS.map(
        (item, index) => `
          <button class="dock-item ${index === active ? "active" : ""}"
            data-action="dock"
            data-index="${index}"
            data-target="${item.screen}"
            aria-label="${item.label}"
            aria-current="${index === active ? "page" : "false"}">
            ${iconMarkup(item.icon)}
            <span class="dock-label">${item.label}</span>
          </button>`,
      ).join("")}
    </div>`;
  positionDockIndicator(active);
}

function homeView() {
  const days = relationshipDays();
  const next = nextAnnualEvent();
  const memory = sortedRecords()[0];
  const period = periodStatus();
  return `<section class="view">
    <header class="page-head home-page-head" style="align-items:flex-start">
      <div>
        <p class="eyebrow">${cnDate(new Date(), { weekday: "short" })}</p>
        <h1 class="page-title">今天也在一起</h1>
      </div>
      <div class="icon-row">
        <button class="icon-button" data-action="navigate" data-target="search" aria-label="搜索">${iconMarkup("search")}</button>
        <button class="icon-button" data-action="navigate" data-target="notifications" aria-label="通知">${iconMarkup("bell")}</button>
        <button class="icon-button" data-action="open-page-menu" data-screen="home" aria-label="更多">${iconMarkup("more")}</button>
      </div>
    </header>

    <div class="glass-card spotlight-card hero-card">
      <div class="hero-top">
        ${iconMarkup("heart")}
        <span style="color:var(--apricot-deep)">在一起</span>
        <span class="hero-countdown">距离 1000 天 · ${Math.max(0, 1000 - days)} 天</span>
      </div>
      <div class="hero-number">${days}</div>
      <div class="hero-note">天 · 还有好多平常日子要一起过</div>
    </div>

    <div class="quick-grid">
      <button class="quick-item spotlight-card" data-action="poke">
        <span class="quick-icon apricot">${iconMarkup("poke")}</span>
        <span class="quick-copy"><strong>戳一下</strong><small>想你啦</small></span>
      </button>
      <button class="quick-item spotlight-card" data-action="navigate" data-target="daily">
        <span class="quick-icon sage">${iconMarkup("question")}</span>
        <span class="quick-copy"><strong>每日一问</strong><small>${state.dailyAnswers[DAILY_QUESTIONS[0]] ? "答过啦" : "等你回答"}</small></span>
      </button>
      <button class="quick-item spotlight-card" data-action="navigate" data-target="anniversaries">
        <span class="quick-icon sky">${iconMarkup("calendar")}</span>
        <span class="quick-copy"><strong>纪念日</strong><small>${next ? `${next.days} 天` : "去看看"}</small></span>
      </button>
    </div>

    ${memory ? memoryCardMarkup(memory) : emptyState("还没有共同回忆", "从“记录”开始留下今天。", "new")}

    <button class="care-card" data-action="navigate" data-target="period">
      <span class="care-icon">${iconMarkup("drop")}</span>
      <span class="care-copy">
        <strong>例假关怀 · ${period.daysUntil <= 0 ? "今天可能开始" : `预计还有 ${period.daysUntil} 天`}</strong>
        <span>${state.period.shareWithPartner ? "伴侣只收到关怀提醒 · 周期细节仅你可见" : "仅你可见 · 伴侣提醒未开启"}</span>
      </span>
      ${iconMarkup("chevron")}
    </button>
  </section>`;
}

function memoryCardMarkup(record, compact = true) {
  return `<article class="glass-card spotlight-card memory-card" data-action="toggle-memory" role="button" tabindex="0" aria-expanded="false">
    <div class="memory-summary">
      <div>
        <div class="memory-kicker">今天的共同回忆</div>
        <div class="memory-title">${escapeHtml(record.title)}</div>
        <div class="memory-excerpt">${compact ? "点击这张卡片，原位展开为完整回忆。" : escapeHtml(record.text)}</div>
      </div>
      <div class="memory-thumb">
        ${recordMediaMarkup(record, "media-cover")}
      </div>
    </div>
    <div class="memory-expanded">
      <div>
        <div class="memory-full">${escapeHtml(record.text)}
          <small>${escapeHtml(record.date)} · ${escapeHtml(record.mood)} · ${escapeHtml(record.tag)} · 双人可见</small>
        </div>
      </div>
    </div>
  </article>`;
}

function timelineView() {
  const records = sortedRecords();
  return `<section class="view">
    <header class="page-head" style="align-items:flex-start">
      <div>
        <p class="eyebrow">第 ${relationshipDays()} 天 · 今天也值得记住</p>
        <h1 class="page-title">时光</h1>
      </div>
      <div class="icon-row">
        <button class="icon-button" data-action="navigate" data-target="search" aria-label="搜索">${iconMarkup("search")}</button>
        <button class="icon-button" data-action="navigate" data-target="anniversaries" aria-label="收藏">${iconMarkup("heart")}</button>
        <button class="icon-button" data-action="open-page-menu" data-screen="timeline" aria-label="更多">${iconMarkup("more")}</button>
      </div>
    </header>
    <div class="segmented" style="margin-bottom:14px">
      <button class="active">时间线</button>
      <button data-action="navigate" data-target="calendar">日历</button>
    </div>
    ${timelineMemoryMarkup()}
    <div class="section-head" style="margin-top:16px">
      <h2>${new Date().getFullYear()} · ${String(new Date().getMonth() + 1).padStart(2, "0")}</h2>
      <span>${records.length} 个瞬间</span>
    </div>
    <div class="record-list">
      ${records.length ? records.map(recordCardMarkup).join("") : emptyState("还没有记录", "把今天的一点点留在这里。", "new")}
    </div>
  </section>`;
}

function timelineMemoryMarkup() {
  const older = sortedRecords().at(-1);
  return `<div class="timeline-memory">
    <small>去年今天</small>
    <h3>${escapeHtml(older?.title || "第一次一起看海")}</h3>
    <p>${escapeHtml(older?.text || "风很大，但我们没有松开手。")}</p>
  </div>`;
}

function recordCardMarkup(record) {
  return `<button class="glass-card spotlight-card record-card" data-action="open-record" data-id="${record.id}">
    <span class="record-photo ${record.color} ${record.photo || record.mediaId ? "has-image" : ""}">
      ${recordMediaMarkup(record, "media-cover")}
    </span>
    <span class="record-copy">
      <span class="record-date">${escapeHtml(record.date.slice(5).replace("-", " · "))}</span>
      <h3>${escapeHtml(record.title)}</h3>
      <p>${escapeHtml(record.text)}</p>
      <span class="record-meta">
        <span class="tag"># ${escapeHtml(record.tag)}</span>
        <span class="reaction-count">♡ ${record.likes || 0} · 评论 ${record.comments?.length || 0}</span>
      </span>
    </span>
  </button>`;
}

function calendarView() {
  const year = ui.calendarDate.getFullYear();
  const month = ui.calendarDate.getMonth();
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const recordDates = new Set(state.records.map((record) => record.date));
  const period = periodStatus();
  const periodDays = new Set();
  (state.period.records || []).forEach((entry) => {
    const length = entry.end
      ? Math.max(1, diffDays(parseDate(entry.start), parseDate(entry.end)) + 1)
      : state.period.periodLength;
    Array.from({ length }, (_, index) => {
      periodDays.add(toIso(addDays(entry.start, index)));
    });
  });
  Array.from({ length: state.period.periodLength }, (_, index) => {
    periodDays.add(toIso(addDays(period.nextStart, index)));
  });
  const selectedRecords = state.records.filter(
    (record) => record.date === ui.selectedCalendarDate,
  );
  const cells = [];
  for (let i = 0; i < startOffset; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);

  return `<section class="view">
    <header class="page-head" style="align-items:flex-start">
      <div>
        <p class="eyebrow">${state.profile.me} × ${state.profile.partner}</p>
        <h1 class="page-title">${year} 年 ${month + 1} 月</h1>
      </div>
      <div class="icon-row">
        <button class="icon-button" data-action="calendar-prev" aria-label="上个月">${iconMarkup("chevron", "back-chevron")}</button>
        <button class="icon-button" data-action="calendar-next" aria-label="下个月">${iconMarkup("chevron")}</button>
        <button class="icon-button" data-action="open-page-menu" data-screen="calendar" aria-label="更多">${iconMarkup("more")}</button>
      </div>
    </header>
    <div class="segmented" style="margin-bottom:14px">
      <button data-action="navigate" data-target="timeline">时间线</button>
      <button class="active">日历</button>
    </div>
    <div class="glass-card calendar-card">
      <div class="calendar-grid">
        ${["一", "二", "三", "四", "五", "六", "日"].map((day) => `<span class="calendar-weekday">${day}</span>`).join("")}
        ${cells
          .map((day) => {
            if (!day) return `<span></span>`;
            const iso = toIso(new Date(year, month, day));
            const classes = [
              "calendar-day",
              iso === todayIso ? "today" : "",
              recordDates.has(iso) ? "event" : "",
              periodDays.has(iso) ? "period" : "",
              iso === ui.selectedCalendarDate ? "selected" : "",
            ]
              .filter(Boolean)
              .join(" ");
            return `<button class="${classes}" data-action="calendar-select" data-date="${iso}">${day}</button>`;
          })
          .join("")}
      </div>
      <div class="legend" style="justify-content:center;margin-top:12px">
        <span><i style="background:var(--sage)"></i>有记录</span>
        <span><i style="background:var(--health)"></i>周期提醒</span>
        <span><i style="background:var(--apricot)"></i>今天</span>
      </div>
    </div>
    <div class="section-head" style="margin-top:16px"><h2>${cnDate(ui.selectedCalendarDate)}</h2><span>${selectedRecords.length} 条记录</span></div>
    <div class="record-list">
      ${selectedRecords.length ? selectedRecords.map(recordCardMarkup).join("") : emptyState("这一天还很安静", "可以补记一段回忆。", "new", ui.selectedCalendarDate)}
    </div>
  </section>`;
}

function detailView() {
  const record =
    state.records.find((item) => item.id === ui.selectedRecordId) ||
    sortedRecords()[0];
  if (!record) return emptyState("记录不存在", "返回时光重新选择。", "timeline");
  return `<section class="view">
    ${pageHead(record.title, "timeline")}
    <div class="record-detail-hero ${record.color} ${record.photo || record.mediaId ? "has-media" : ""}">
      ${record.photo || record.mediaId ? recordMediaMarkup(record, "record-detail-media", true) : '<div class="photo"></div><div class="sun"></div>'}
      <div class="media-gradient"></div>
      <span>${escapeHtml(record.date)} · ${escapeHtml(record.mood)}</span>
    </div>
    <div class="record-meta" style="margin:14px 0">
      <span class="tag"># ${escapeHtml(record.tag)}</span>
      <span class="reaction-count">${record.private ? "仅自己可见" : "双人可见"}</span>
    </div>
    <h1 class="page-title small" style="margin-bottom:10px">${escapeHtml(record.title)}</h1>
    <p style="font-size:14px;line-height:1.8;color:var(--text)">${escapeHtml(record.text)}</p>
    <div class="chip-row" style="margin-top:16px">
      <button class="pill ${record.liked ? "active" : ""}" data-action="like-record" data-id="${record.id}">♡ ${record.likes || 0}</button>
      <span class="pill">评论 ${record.comments?.length || 0}</span>
      <span class="pill">收藏</span>
    </div>
    <div class="glass-card comment-box" style="margin-top:18px">
      <div class="section-head"><h2>两个人的回应</h2><span>${record.comments?.length || 0}</span></div>
      ${(record.comments || [])
        .map(
          (comment) => `<div class="comment">
            <span class="avatar micro ${comment.author === state.profile.me ? "sage" : "apricot"}">${escapeHtml(avatarText(comment.author))}</span>
            <div class="comment-content"><strong>${escapeHtml(comment.author)}</strong><p>${escapeHtml(comment.text)}</p></div>
          </div>`,
        )
        .join("")}
      <form id="comment-form" class="composer" data-id="${record.id}">
        <input class="input" name="comment" placeholder="说点什么…" aria-label="评论" />
        <button class="icon-button solid" type="submit" aria-label="发送">${iconMarkup("chevron")}</button>
      </form>
    </div>
  </section>`;
}

function newRecordView() {
  return `<section class="view">
    ${pageHead("新日常", "home")}
    <form id="record-form" class="stack">
      <div class="chip-row">
        ${RECORD_TAGS.map(
          (tag, index) => `<button type="button" class="pill ${index === 0 ? "active" : ""}" data-action="select-tag" data-value="${tag}"># ${tag}</button>`,
        ).join("")}
      </div>
      <div class="glass-card form-card stack">
        <div class="field">
          <label for="record-title">标题</label>
          <input class="input" id="record-title" name="title" value="${escapeHtml(ui.recordDraft?.title || "")}" placeholder="给今天起个名字" required />
        </div>
        <div class="field">
          <label for="record-text">今天发生了什么？</label>
          <textarea class="textarea" id="record-text" name="text" placeholder="写下日常，或者只放一张照片也很好。" required>${escapeHtml(ui.recordDraft?.text || "")}</textarea>
        </div>
        <div class="media-uploader ${ui.photoMedia || ui.photoPreviewUrl ? "has-media" : ""}">
          <button type="button" class="media-upload-trigger" data-action="pick-photo">
            ${
              ui.photoPreviewUrl
                ? ui.photoMedia?.kind === "video"
                  ? `<video class="media-upload-preview" src="${escapeHtml(ui.photoPreviewUrl)}" autoplay muted loop playsinline></video>`
                  : `<img class="media-upload-preview" src="${escapeHtml(ui.photoPreviewUrl)}" alt="" />`
                : `<span class="media-upload-empty">
                    <span class="media-upload-icon">${iconMarkup("camera")}</span>
                    <strong>添加照片或视频</strong>
                    <small>会自动铺满画面并保持比例</small>
                  </span>`
            }
          </button>
          ${
            ui.photoMedia
              ? `<button type="button" class="media-remove-button" data-action="remove-photo" aria-label="移除媒体">${iconMarkup("close")}</button>`
              : ""
          }
        </div>
        <input type="hidden" id="selected-tag" name="tag" value="${RECORD_TAGS[0]}" />
        <div class="mood-row">
          ${MOODS.map(
            (mood, index) => `<button type="button" class="mood ${index === 0 ? "active" : ""}" data-action="select-mood" data-value="${mood}">${mood}</button>`,
          ).join("")}
        </div>
        <input type="hidden" id="selected-mood" name="mood" value="${MOODS[0]}" />
        <div class="profile-grid">
          <div class="field">
            <label for="record-date">日期</label>
            <input class="input" id="record-date" type="date" name="date" value="${escapeHtml(ui.recordDraft?.date || todayIso)}" />
          </div>
          <div class="field">
            <label for="record-visibility">可见范围</label>
            <select class="select" id="record-visibility" name="visibility">
              <option value="shared" ${ui.recordDraft?.visibility === "private" ? "" : "selected"}>双方可见</option>
              <option value="private" ${ui.recordDraft?.visibility === "private" ? "selected" : ""}>仅自己可见</option>
            </select>
          </div>
        </div>
      </div>
      <div class="record-actions">
        <button class="button ghost" type="button" data-action="toast" data-message="草稿已保存在本机">存草稿</button>
        <button class="button full" type="submit">保存到时光</button>
      </div>
    </form>
  </section>`;
}

function anniversariesView() {
  const next = nextAnnualEvent();
  const items = anniversaryItems();
  return `<section class="view">
    <header class="page-head" style="align-items:flex-start">
      <div>
        <p class="eyebrow">把重要的日子提前放进心里</p>
        <h1 class="page-title">纪念日</h1>
      </div>
      <div class="icon-row">
        <button class="icon-button solid" data-action="add-anniversary" aria-label="添加纪念日">${iconMarkup("add")}</button>
        <button class="icon-button" data-action="open-page-menu" data-screen="anniversaries" aria-label="更多">${iconMarkup("more")}</button>
      </div>
    </header>
    ${
      next
        ? `<div class="countdown-hero">
            <small>下一个纪念日</small>
            <h2>${escapeHtml(next.item.title)}</h2>
            <div class="countdown-number">${next.days}</div>
            <div style="margin-top:6px;font-size:11px">天后 · ${cnDate(next.date)}</div>
          </div>`
        : emptyState("还没有纪念日", "添加一个值得期待的日子。", "anniversaries")
    }
    <div class="stat-grid" style="margin:12px 0 16px">
      <div class="glass-card stat"><strong style="color:var(--apricot)">${relationshipDays()}</strong><span>在一起的天数</span></div>
      <div class="glass-card stat"><strong style="color:var(--sage)">${items[0]?.days || 0}</strong><span>${escapeHtml(items[0]?.title || "重要的日子")}</span></div>
      <div class="glass-card stat"><strong style="color:var(--sky)">${items[1]?.days || 0}</strong><span>${escapeHtml(items[1]?.title || "下一个日子")}</span></div>
    </div>
    <div class="section-head"><h2>准备一起做</h2><span>${state.anniversaryChecklist.filter((item) => item.done).length}/${state.anniversaryChecklist.length}</span></div>
    <div class="glass-card form-card checklist" style="margin-top:10px">
      ${state.anniversaryChecklist
        .map(
          (item, index) => `<button class="check-item ${item.done ? "done" : ""}" data-action="toggle-prep" data-index="${index}">
            <span class="check-box">${item.done ? "✓" : ""}</span>
            <span class="check-label">${escapeHtml(item.text)}</span>
            <span class="check-owner">${escapeHtml(item.owner)}</span>
          </button>`,
        )
        .join("")}
    </div>
  </section>`;
}

function anniversaryItems() {
  return state.anniversaries
    .map((item) => {
      const eventDate = nextYearOccurrence(item.date);
      return {
        item,
        date: eventDate,
        days: Math.max(0, diffDays(new Date(), eventDate)),
      };
    })
    .sort((a, b) => a.days - b.days);
}

function nextAnnualEvent() {
  return anniversaryItems()[0] || null;
}

function nextYearOccurrence(value) {
  const original = parseDate(value);
  let nextDate = new Date(now.getFullYear(), original.getMonth(), original.getDate());
  if (nextDate < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
    nextDate = new Date(now.getFullYear() + 1, original.getMonth(), original.getDate());
  }
  return nextDate;
}

function dailyView() {
  const question = DAILY_QUESTIONS[ui.dailyIndex % DAILY_QUESTIONS.length];
  const answer = state.dailyAnswers[question];
  return `<section class="view">
    ${pageHead("每日一问", "home")}
    <div class="glass-card question-card spotlight-card">
      <div class="section-head"><span class="eyebrow">DAY ${relationshipDays()}</span><span class="pill active">12 · 12</span></div>
      <h1 class="page-title small" style="font-size:25px;line-height:1.4;margin-top:12px">${escapeHtml(question)}</h1>
      <div class="stack" style="margin-top:18px">
        <div class="answer-card">
          <div class="answer-head">
            <span class="avatar micro sage">${escapeHtml(avatarText(state.profile.me))}</span>
            <strong>${escapeHtml(state.profile.me)}</strong>
            <time>${answer?.me ? "已回答" : "等你"}</time>
          </div>
          <p>${escapeHtml(answer?.me || "写下你现在最真实的想法。")}</p>
        </div>
        <div class="answer-card">
          <div class="answer-head">
            <span class="avatar micro apricot">${escapeHtml(avatarText(state.profile.partner))}</span>
            <strong>${escapeHtml(state.profile.partner)}</strong>
            <time>09:10</time>
          </div>
          <p>${escapeHtml(answer?.partner || "她的回答会在手机号绑定完成后同步到这里。")}</p>
        </div>
      </div>
      <div class="chip-row" style="margin-top:14px">
        <span class="pill active">♡ 一起</span><span class="pill">抱抱</span><span class="pill">想你了</span>
      </div>
    </div>
    <form id="daily-form" class="glass-card form-card stack" style="margin-top:14px">
      <div class="field">
        <label for="daily-answer">我的回答</label>
        <textarea id="daily-answer" class="textarea" name="answer" style="min-height:96px" placeholder="轻轻写下你的回答…">${escapeHtml(answer?.me || "")}</textarea>
      </div>
      <button class="button full" type="submit">保存回答</button>
    </form>
    <div class="section-head" style="margin-top:18px"><h2>以前的回答</h2><button class="button ghost" data-action="next-question">下一题 →</button></div>
    <div class="record-list">
      ${DAILY_QUESTIONS.slice(1, 4)
        .map(
          (item, index) => `<button class="glass-card settings-row" data-action="set-question" data-index="${index + 1}">
            <span class="settings-copy"><strong>${escapeHtml(item)}</strong><small>${state.dailyAnswers[item]?.me ? "已回答" : "还没回答"}</small></span>
            ${iconMarkup("chevron")}
          </button>`,
        )
        .join("")}
    </div>
  </section>`;
}

function plansView() {
  const wish = state.plans[0];
  return `<section class="view">
    <header class="page-head" style="align-items:flex-start">
      <div>
        <p class="eyebrow">把“下次一起”变成具体的一天</p>
        <h1 class="page-title">我们的计划</h1>
      </div>
      <div class="icon-row">
        <button class="icon-button solid" data-action="add-plan" aria-label="添加计划">${iconMarkup("add")}</button>
        <button class="icon-button" data-action="open-page-menu" data-screen="plans" aria-label="更多">${iconMarkup("more")}</button>
      </div>
    </header>
    <button class="next-plan spotlight-card" data-action="navigate" data-target="wish">
      <small>下一个共同计划</small>
      <h2>${escapeHtml(wish?.title || "一起去海边看日出")}</h2>
      <p>${wish ? `${cnDate(wish.date)} · ${wish.progress}/${wish.total} 个准备` : "一起写下一个愿望"}</p>
      <div style="display:flex;justify-content:flex-end;margin-top:-28px">
        <span class="avatar micro sage">${escapeHtml(avatarText(state.profile.me))}</span>
        <span class="avatar micro apricot" style="margin-left:-7px">${escapeHtml(avatarText(state.profile.partner))}</span>
      </div>
    </button>
    <div class="plan-grid" style="margin-top:12px">
      <button class="glass-card spotlight-card plan-tile" data-action="navigate" data-target="anniversaries">
        <span class="plan-tile-icon" style="background:rgba(233,153,127,.15)">${iconMarkup("calendar")}</span>
        <strong>纪念日</strong><small>${state.anniversaries.length} 个日子</small>
      </button>
      <button class="glass-card spotlight-card plan-tile" data-action="navigate" data-target="wish">
        <span class="plan-tile-icon" style="background:rgba(143,169,155,.16)">${iconMarkup("heart")}</span>
        <strong>愿望清单</strong><small>${state.plans.length} 个愿望</small>
      </button>
      <button class="glass-card spotlight-card plan-tile" data-action="toast" data-message="约会灵感已准备好 8 个模板">
        <span class="plan-tile-icon" style="background:rgba(149,175,196,.16)">${iconMarkup("poke")}</span>
        <strong>约会灵感</strong><small>8 个想法</small>
      </button>
      <button class="glass-card spotlight-card plan-tile" data-action="navigate" data-target="anniversaries">
        <span class="plan-tile-icon" style="background:rgba(200,116,125,.12)">${iconMarkup("question")}</span>
        <strong>共同待办</strong><small>${state.anniversaryChecklist.filter((item) => !item.done).length} 件待完成</small>
      </button>
    </div>
    <div class="glass-card settings-row" style="margin-top:12px">
      <span class="settings-icon" style="background:rgba(233,153,127,.14)">${iconMarkup("calendar")}</span>
      <span class="settings-copy"><strong>本月共同开销</strong><small>餐饮 286 · 出行 114</small></span>
      <strong style="font-family:var(--number);color:var(--apricot-deep)">¥400</strong>
    </div>
  </section>`;
}

function wishView() {
  const wish = state.plans[0];
  if (!wish) return emptyState("还没有计划", "添加一个想一起完成的事情。", "plans");
  return `<section class="view">
    ${pageHead(wish.title, "plans")}
    <div class="record-detail-hero" style="min-height:190px;background:linear-gradient(125deg,#5f92a1,#b8cec3 58%,#f7d0a7)">
      <div class="sun" style="width:60px;height:60px;right:28px;bottom:42px"></div>
      <span>WISH · ${escapeHtml(cnDate(wish.date))}</span>
    </div>
    <div class="stat-grid" style="margin:12px 0">
      <div class="glass-card stat"><strong style="font-size:14px">${cnDate(wish.date)}</strong><span>目标日期</span></div>
      <div class="glass-card stat"><strong style="font-size:14px">¥ ${escapeHtml(wish.budget)}</strong><span>预计预算</span></div>
      <div class="glass-card stat"><strong style="font-size:14px">一起</strong><span>负责人</span></div>
    </div>
    <div class="glass-card form-card">
      <div class="section-head"><h2>准备进度</h2><span>${wish.progress}/${wish.total}</span></div>
      <div class="progress-track" style="margin-top:10px"><span style="width:${(wish.progress / wish.total) * 100}%"></span></div>
      <div class="checklist" style="margin-top:14px">
        ${wish.tasks
          .map(
            (task, index) => `<button class="check-item ${task.done ? "done" : ""}" data-action="toggle-wish-task" data-index="${index}">
              <span class="check-box">${task.done ? "✓" : ""}</span>
              <span class="check-label">${escapeHtml(task.text)}</span>
              <span class="check-owner">${escapeHtml(task.owner)}</span>
            </button>`,
          )
          .join("")}
      </div>
    </div>
    <div class="notice" style="margin-top:14px">
      <strong>关于这次愿望</strong><br />${escapeHtml(wish.note)}
    </div>
    <div style="display:flex;gap:10px;margin-top:18px">
      <button class="button secondary" data-action="add-wish-task">添加准备</button>
      <button class="button full" data-action="complete-wish">完成后转为回忆</button>
    </div>
  </section>`;
}

function sortedPeriodRecords() {
  return [...(state.period.records || [])].sort((a, b) =>
    String(b.start).localeCompare(String(a.start)),
  );
}

function periodStatus() {
  const latest = sortedPeriodRecords()[0];
  const last = parseDate(latest?.start || state.period.lastStart);
  let nextStart = addDays(last, state.period.cycleLength);
  const current = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (nextStart < current) {
    const missed = Math.max(
      1,
      Math.ceil(diffDays(nextStart, current) / state.period.cycleLength),
    );
    nextStart = addDays(nextStart, missed * state.period.cycleLength);
  }
  return {
    nextStart,
    daysUntil: Math.max(0, diffDays(new Date(), nextStart)),
    cycleLength: state.period.cycleLength,
    periodLength: state.period.periodLength,
  };
}

function periodView() {
  const period = periodStatus();
  const periodRecords = sortedPeriodRecords();
  return `<section class="view">
    ${pageHead("例假关怀", "home")}
    <p class="faint" style="text-align:center;font-size:10px;margin:-6px 0 12px">
      仅你可见 · 周期细节不会自动同步给对方
    </p>
    <div class="cycle-card spotlight-card">
      <small style="color:var(--health);font-weight:600">一次温柔的提醒</small>
      <h2>${period.daysUntil <= 0 ? "今天可能开始" : `预计 ${period.daysUntil} 天后`}</h2>
      <p class="muted" style="font-size:11px;margin:0">
        周期 ${period.cycleLength} 天 · 经期通常 ${period.periodLength} 天
      </p>
      <div class="cycle-strip">
        ${Array.from({ length: 20 }, (_, index) => {
          const cls = index < 5 ? "period" : index >= 10 && index <= 14 ? "fertile" : "";
          return `<span class="cycle-day ${cls} ${index === 16 ? "today" : ""}"></span>`;
        }).join("")}
      </div>
      <div class="legend">
        <span><i style="background:var(--health)"></i>经期</span>
        <span><i style="background:var(--sage)"></i>易孕期</span>
        <span><i style="background:var(--text-faint)"></i>日常</span>
      </div>
    </div>
    <div class="quick-grid">
      <button class="quick-item" data-action="add-period-record">
        <span class="quick-icon apricot">${iconMarkup("calendar")}</span>
        <span class="quick-copy"><strong>录入本月</strong><small>手动填写日期</small></span>
      </button>
      <button class="quick-item" data-action="symptom">
        <span class="quick-icon sky">${iconMarkup("drop")}</span>
        <span class="quick-copy"><strong>症状</strong><small>${state.period.symptoms.join("、") || "未记录"}</small></span>
      </button>
      <button class="quick-item" data-action="toggle-period-share">
        <span class="quick-icon sage">${iconMarkup("bell")}</span>
        <span class="quick-copy"><strong>提醒设置</strong><small>${state.period.shareWithPartner ? "伴侣可收到" : "仅自己可见"}</small></span>
      </button>
    </div>
    <div class="section-head" style="margin-top:18px">
      <h2>每月记录</h2>
      <button class="button ghost" type="button" data-action="add-period-record">＋ 添加</button>
    </div>
    <div class="period-history-list">
      ${
        periodRecords.length
          ? periodRecords
              .map(
                (entry) => `<div class="period-history-item">
                  <button class="period-history-main" type="button" data-action="edit-period-record" data-id="${escapeHtml(entry.id)}">
                    <span class="period-history-date">${cnDate(entry.start)}${entry.end ? ` — ${cnDate(entry.end)}` : ""}</span>
                    <small>${escapeHtml(entry.note || "已手动记录")}</small>
                  </button>
                  <button class="period-history-delete" type="button" data-action="delete-period-record" data-id="${escapeHtml(entry.id)}" aria-label="删除本次记录">${iconMarkup("trash")}</button>
                </div>`,
              )
              .join("")
          : `<div class="period-history-empty">例假不规律时，可以在每次来临时手动补充日期。</div>`
      }
    </div>
    <div class="section-head" style="margin-top:16px"><h2>今天可以照顾她</h2><span>共同关怀</span></div>
    <div class="glass-card form-card checklist" style="margin-top:10px">
      ${state.period.care
        .map(
          (item, index) => `<button class="check-item ${item.done ? "done" : ""}" data-action="toggle-care" data-index="${index}">
            <span class="check-box">${item.done ? "✓" : ""}</span>
            <span class="check-label">${escapeHtml(item.text)}</span>
          </button>`,
        )
        .join("")}
    </div>
    <div class="notice" style="margin-top:14px;background:rgba(246,227,229,.7)">
      <strong>让${escapeHtml(state.profile.partner)}收到关怀提醒</strong><br />
      只提示“可能快到了”，不显示周期与症状。
      <div style="display:flex;justify-content:flex-end;margin-top:8px">
        <button class="toggle ${state.period.shareWithPartner ? "on" : ""}" data-action="toggle-period-share" aria-label="伴侣关怀提醒"></button>
      </div>
    </div>
    <p class="faint" style="text-align:center;font-size:9px;line-height:1.5">
      记录仅作周期辅助，不替代医疗建议。
    </p>
    <button class="button full" data-action="add-period-record" style="margin-top:10px">手动录入本月经期</button>
  </section>`;
}

function usView() {
  return `<section class="view">
    <header class="page-head" style="align-items:flex-start">
      <div>
        <p class="eyebrow">只属于你们两个人</p>
        <h1 class="page-title">我们</h1>
      </div>
      <div class="icon-row">
        <button class="icon-button" data-action="navigate" data-target="notifications">${iconMarkup("bell")}</button>
        <button class="icon-button" data-action="toast" data-message="已经是最喜欢的样子">${iconMarkup("heart")}</button>
        <button class="icon-button" data-action="open-page-menu" data-screen="us" aria-label="更多">${iconMarkup("more")}</button>
      </div>
    </header>
    <div class="countdown-hero" style="min-height:158px;background:linear-gradient(125deg,#f5d7cf,#e5b8ac 58%,#aec7bb)">
      <div style="display:flex">
        <span class="avatar sage" style="border:3px solid rgba(255,255,255,.7)">${escapeHtml(avatarText(state.profile.me))}</span>
        <span class="avatar apricot" style="margin-left:-12px;border:3px solid rgba(255,255,255,.7)">${escapeHtml(avatarText(state.profile.partner))}</span>
      </div>
      <h2 style="color:var(--text);margin-top:16px">${escapeHtml(state.profile.me)} × ${escapeHtml(state.profile.partner)}</h2>
      <p style="color:var(--text-soft)">在一起 ${relationshipDays()} 天 · ${escapeHtml(state.profile.startDate.replaceAll("-", "."))}</p>
      <button class="hero-edit-button" type="button" data-action="edit-relationship">
        ${iconMarkup("edit")} 修改在一起日期
      </button>
    </div>
    <div class="glass-card settings-list" style="margin-top:14px">
      ${settingsRow("drop", "例假与纪念日", "周期提醒 · 重要日子", "period")}
      ${settingsRow("bell", "通知与提醒", "伴侣动态 · 免打扰", "notifications")}
      ${settingsRow("us", "隐私与数据", "应用锁 · 导出 · 解绑", "privacy")}
      ${settingsRow("palette", "主题与外观", "主题配色 · 自定义背景", "appearance")}
      ${settingsRow("question", "帮助与反馈", "常见问题 · 使用说明", "toast", "羊橙日记 2.2.3")}
    </div>
    <p class="faint" style="text-align:center;font-size:9px;line-height:1.6">
      数据只属于你们两个人。没有公开主页，也不会给第三个人看。
    </p>
  </section>`;
}

function appearanceView() {
  const themes = [
    { id: "porcelain", name: "月白玻璃", note: "温润、干净、默认" },
    { id: "sage", name: "雾霭青", note: "安静、自然、柔和" },
    { id: "rose", name: "晨曦粉", note: "温柔、亲密、轻盈" },
    { id: "ocean", name: "远山蓝", note: "清爽、克制、通透" },
  ];
  return `<section class="view">
    ${pageHead("主题与外观", "us", "让空间更像你们自己")}
    <div class="section-head"><h2>页面风格</h2><span>${themes.length} 套主题</span></div>
    <div class="theme-grid">
      ${themes
        .map(
          (theme) => `<button class="theme-option ${state.settings.theme === theme.id ? "active" : ""}"
            type="button" data-action="select-theme" data-theme="${theme.id}">
            <span class="theme-swatch theme-swatch-${theme.id}">
              <i></i><i></i><i></i>
            </span>
            <span class="theme-option-copy">
              <strong>${theme.name}</strong>
              <small>${theme.note}</small>
            </span>
            ${state.settings.theme === theme.id ? `<span class="theme-check">✓</span>` : ""}
          </button>`,
        )
        .join("")}
    </div>

    <div class="section-head" style="margin-top:24px"><h2>自定义背景</h2><span>自动适配全屏</span></div>
    <div class="glass-card form-card background-settings">
      <div class="background-preview ${state.settings.backgroundMediaId || state.settings.backgroundUrl ? "has-image" : ""}">
        <div class="background-preview-image" ${
          state.settings.backgroundMediaId
            ? `data-media-id="${escapeHtml(state.settings.backgroundMediaId)}"
              data-fallback-src="${escapeHtml(normalizedRemoteMediaUrl(state.settings.backgroundUrl))}"
              data-background-preview`
            : state.settings.backgroundUrl
              ? `style="background-image:url('${escapeHtml(normalizedRemoteMediaUrl(state.settings.backgroundUrl))}')"`
              : ""
        }></div>
        <div class="background-preview-copy">
          <strong>${state.settings.backgroundMediaId ? "已使用自定义照片" : "上传一张你们的照片"}</strong>
          <small>照片会以 cover 模式铺满页面，并自动虚化处理。</small>
        </div>
      </div>
      <div class="background-actions">
        <button class="button secondary" type="button" data-action="pick-background">${iconMarkup("image")}选择照片</button>
        ${
          state.settings.backgroundMediaId || state.settings.backgroundUrl
            ? `<button class="button ghost danger-text" type="button" data-action="remove-background">移除背景</button>`
            : ""
        }
      </div>
      <div class="blur-control">
        <div class="section-head"><label for="background-blur">背景虚化</label><span id="background-blur-value">${state.settings.backgroundBlur}px</span></div>
        <input id="background-blur" type="range" min="0" max="32" step="1" value="${state.settings.backgroundBlur}" />
      </div>
    </div>
    <div class="notice" style="margin-top:14px">
      <strong>媒体自动适配</strong><br />
      记录中的照片和视频会按照预留区域自动裁切铺满，不再出现留白、脱框或比例错位。
    </div>
  </section>`;
}

function settingsRow(icon, title, sub, action, message = "") {
  return `<button class="settings-row" data-action="${action === "toast" ? "toast" : "navigate"}"
    ${action === "toast" ? `data-message="${escapeHtml(message)}"` : `data-target="${action}"`}>
    <span class="settings-icon" style="background:rgba(233,153,127,.12)">${iconMarkup(icon)}</span>
    <span class="settings-copy"><strong>${title}</strong><small>${sub}</small></span>
    ${iconMarkup("chevron", "chevron")}
  </button>`;
}

function notificationsView() {
  const rows = [
    ["partnerUpdates", "伴侣动态", "发布、评论、贴纸", "apricot"],
    ["dailyQuestion", "每日一问", "她回答后提醒我", "sage"],
    ["anniversaries", "纪念日", "提前 7 / 3 / 1 天", "apricot"],
    ["periodCare", "例假关怀", "她允许时，只提示可能快到了", "drop"],
  ];
  return `<section class="view">
    ${pageHead("通知与提醒", "us")}
    <p class="faint" style="text-align:center;font-size:10px;margin:-6px 0 15px">
      提醒存在，但不会打扰你们的生活。
    </p>
    <div class="glass-card settings-list">
      ${rows
        .map(
          ([key, title, sub, icon]) => `<div class="settings-row">
            <span class="settings-icon" style="background:rgba(233,153,127,.12)">${iconMarkup(icon)}</span>
            <span class="settings-copy"><strong>${title}</strong><small>${sub}</small></span>
            <button class="toggle ${state.settings[key] ? "on" : ""}" data-action="toggle-setting" data-key="${key}" aria-label="${title}"></button>
          </div>`,
        )
        .join("")}
    </div>
    <div class="glass-card form-card" style="margin-top:14px">
      <div class="section-head"><h2>免打扰时间</h2><span>${escapeHtml(state.settings.quietStart)} → ${escapeHtml(state.settings.quietEnd)}</span></div>
      <div class="progress-track" style="margin-top:12px"><span style="width:63%"></span></div>
    </div>
    <div class="notice" style="margin-top:14px">
      <strong>锁屏隐藏内容：已开启</strong><br />
      锁屏只显示“有一条新的共同回忆”，不会显示照片、正文或周期信息。
    </div>
  </section>`;
}

function privacyView() {
  return `<section class="view">
    ${pageHead("隐私与数据", "us")}
    <div class="glass-card form-card" style="text-align:center">
      <div class="brand-mark" style="width:72px;height:72px;border-radius:23px;margin:0 auto 16px">
        ${brandLogoMarkup("brand-logo brand-logo-compact")}
      </div>
      <h2 class="page-title small">只属于你们的私密空间</h2>
      <p class="muted" style="font-size:11px;line-height:1.65">
        这一版的数据保存在本机。没有公开主页，也不会被第三人通过搜索看到。
      </p>
    </div>
    <div class="glass-card settings-list" style="margin-top:14px">
      <div class="settings-row">
        <span class="settings-icon" style="background:rgba(143,169,155,.16)">${iconMarkup("us")}</span>
        <span class="settings-copy"><strong>应用锁</strong><small>系统级生物识别将在联机版接入</small></span>
        <button class="toggle ${state.settings.appLock ? "on" : ""}" data-action="toggle-setting" data-key="appLock"></button>
      </div>
      <div class="settings-row">
        <span class="settings-icon" style="background:rgba(233,153,127,.13)">${iconMarkup("heart")}</span>
        <span class="settings-copy"><strong>私密记录</strong><small>仅自己可见的记录会单独标记</small></span>
        <button class="toggle ${state.settings.privateByDefault ? "on" : ""}" data-action="toggle-setting" data-key="privateByDefault"></button>
      </div>
      <button class="settings-row" data-action="export-data">
        <span class="settings-icon" style="background:rgba(149,175,196,.16)">${iconMarkup("chevron")}</span>
        <span class="settings-copy"><strong>数据导出</strong><small>导出照片、文字、纪念日和计划</small></span>
        ${iconMarkup("chevron", "chevron")}
      </button>
      <button class="settings-row" data-action="unbind-space">
        <span class="settings-icon" style="background:rgba(200,116,125,.12)">${iconMarkup("drop")}</span>
        <span class="settings-copy"><strong>解绑后归属</strong><small>由创建者决定共同内容的保留方式</small></span>
        ${iconMarkup("chevron", "chevron")}
      </button>
    </div>
    <div class="notice" style="margin-top:14px">
      <strong>账号与数据保护</strong><br />
      手机号仅用于身份验证。共同空间中的数据只向已绑定的两位成员开放。
    </div>
    <button class="button secondary full" data-action="reset-app" style="margin-top:16px">
      清除本机数据并重新开始
    </button>
  </section>`;
}

function searchView() {
  const records = searchRecords(ui.searchQuery);
  return `<section class="view">
    <form id="search-form" class="search-bar">
      ${iconMarkup("search")}
      <input id="search-input" value="${escapeHtml(ui.searchQuery)}" placeholder="搜一段回忆、日期或标签" />
      <button type="button" class="icon-button" data-action="navigate" data-target="timeline" aria-label="取消">×</button>
    </form>
    <div class="section-head" style="margin-top:20px">
      <h2>收藏与搜索</h2><span>${records.length} 个结果</span>
    </div>
    <div id="search-results">
      ${searchResultsMarkup(records)}
    </div>
  </section>`;
}

function searchResultsMarkup(records) {
  if (!records.length) {
    return emptyState("没有找到", "试试“海”、“旅行”或一个日期。", "timeline");
  }
  return `<div class="record-list">${records.map(recordCardMarkup).join("")}</div>`;
}

function searchRecords(query) {
  const keyword = String(query || "").trim().toLowerCase();
  if (!keyword) return sortedRecords();
  return sortedRecords().filter((record) =>
    [record.title, record.text, record.tag, record.date, record.mood]
      .join(" ")
      .toLowerCase()
      .includes(keyword),
  );
}

function sortedRecords() {
  return [...state.records].sort((a, b) => b.date.localeCompare(a.date));
}

function emptyState(title, text, target, selectedDate = "") {
  return `<div class="glass-card empty-state">
    <div>
      <strong>${escapeHtml(title)}</strong>
      <div style="font-size:11px;line-height:1.65;margin-bottom:14px">${escapeHtml(text)}</div>
      <button class="button" data-action="navigate" data-target="${target}" ${selectedDate ? `data-date="${selectedDate}"` : ""}>去记录</button>
    </div>
  </div>`;
}

function openSheet(content) {
  closeSheet();
  ui.sheet = document.createElement("div");
  ui.sheet.className = "modal-backdrop";
  ui.sheet.innerHTML = `<section class="sheet">${content}</section>`;
  document.body.appendChild(ui.sheet);
}

function closeSheet() {
  if (!ui.sheet) return;
  ui.sheet.remove();
  ui.sheet = null;
}

function normalizePhone(value) {
  return String(value || "").replace(/[\s-]/g, "");
}

function validPhone(value) {
  return /^1[3-9]\d{9}$/.test(value) || /^\+\d{8,15}$/.test(value);
}

function updateOtpStatus(message, visible = true) {
  const status = document.getElementById("otp-status");
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("show", visible);
}

function startOtpCooldown(seconds = 60) {
  clearInterval(startOtpCooldown.timer);
  ui.otpCooldown = seconds;
  const tick = () => {
    const button = document.querySelector("[data-action='send-code']");
    if (!button) {
      clearInterval(startOtpCooldown.timer);
      return;
    }
    if (ui.otpCooldown <= 0) {
      clearInterval(startOtpCooldown.timer);
      button.disabled = false;
      button.classList.remove("disabled", "sending");
      button.textContent = "重新发送";
      return;
    }
    button.disabled = true;
    button.classList.remove("sending");
    button.classList.add("disabled");
    button.textContent = `${ui.otpCooldown}s 后重发`;
    ui.otpCooldown -= 1;
  };
  tick();
  startOtpCooldown.timer = setInterval(tick, 1000);
}

async function sendLoginCode() {
  const phoneInput = document.getElementById("phone");
  const phone = normalizePhone(phoneInput?.value);
  if (!validPhone(phone)) {
    showToast("请输入有效的手机号");
    phoneInput?.focus();
    return;
  }
  if (ui.otpSending || ui.otpCooldown > 0) return;

  ui.otpSending = true;
  ui.otpError = "";
  const button = document.querySelector("[data-action='send-code']");
  if (button) {
    button.disabled = true;
    button.classList.add("disabled", "sending");
    button.textContent = "发送中…";
  }
  updateOtpStatus("正在连接短信服务，请稍候…");
  document.getElementById("otp-status")?.classList.remove("error");

  try {
    if (!PREVIEW_MODE) await CoupleApi.sendCode(phone);
  } catch (error) {
    const message = error?.message || "验证码发送失败，请检查网络后稍后重试";
    ui.otpSending = false;
    ui.otpError = message;
    if (button) {
      button.disabled = false;
      button.classList.remove("disabled", "sending");
      button.textContent = "重新发送";
    }
    updateOtpStatus(message);
    document.getElementById("otp-status")?.classList.add("error");
    showToast(message);
    return;
  }

  ui.otpSending = false;
  ui.otpError = "";
  ui.otpSent = true;
  ui.otpPhone = phone;
  state.profile.phone = phone;
  saveState();
  updateOtpStatus(`验证码已发送至 ${phone}`);
  document.getElementById("otp-status")?.classList.remove("error");
  startOtpCooldown();
}

function applySessionUser(user) {
  if (!user) return;
  state.profile.accountId = String(user.id || user.userId || "");
  state.profile.phone = String(user.phone || state.profile.phone || "");
  state.profile.spaceId = String(user.spaceId || "");
  state.profile.partnerPhone = String(user.partnerPhone || "");
}

function applyRemoteSpace(space) {
  if (!space) return;
  const localAppearance = {
    theme: state.settings.theme,
    backgroundMediaId: state.settings.backgroundMediaId,
    backgroundUrl: state.settings.backgroundUrl,
    backgroundBlur: state.settings.backgroundBlur,
  };
  state.profile.spaceId = String(space.id || state.profile.spaceId || "");
  state.profile.inviteCode = String(space.inviteCode || state.profile.inviteCode || "");
  if (space.state && typeof space.state === "object") {
    state = {
      ...state,
      ...space.state,
      profile: { ...state.profile, ...(space.state.profile || {}) },
      period: { ...state.period, ...(space.state.period || {}) },
      settings: {
        ...state.settings,
        ...(space.state.settings || {}),
        ...localAppearance,
      },
    };
  }
}

async function handleLogin(form) {
  const data = new FormData(form);
  const phone = normalizePhone(data.get("phone"));
  const code = String(data.get("code") || "").trim();
  const inviteCode = String(data.get("inviteCode") || "").trim().toUpperCase();
  if (!validPhone(phone)) {
    showToast("请输入有效的手机号");
    return;
  }
  if (!/^\d{6}$/.test(code)) {
    showToast("请输入 6 位短信验证码");
    return;
  }
  if (ui.authMode === "join" && !inviteCode) {
    showToast("请输入伴侣发给你的邀请码");
    return;
  }

  const submit = form.querySelector("button[type='submit']");
  if (submit) {
    submit.disabled = true;
    submit.textContent = "正在验证…";
  }
  try {
    let result;
    if (PREVIEW_MODE && !CoupleApi.isConfigured()) {
      result = {
        token: `preview-${Date.now()}`,
        user: {
          id: `preview-user-${phone.slice(-4)}`,
          phone,
          spaceId: ui.authMode === "join" ? "preview-space" : "",
        },
      };
    } else {
      result = await CoupleApi.verifyCode(phone, code);
      CoupleApi.saveSession(result);
    }
    applySessionUser(result.user);

    if (ui.authMode === "join") {
      if (CoupleApi.isConfigured()) {
        const joined = await CoupleApi.joinSpace(inviteCode);
        applyRemoteSpace(joined.space || joined);
      } else {
        state.profile.inviteCode = inviteCode;
        state.profile.spaceId = "preview-space";
      }
      state.onboarded = true;
      state.screen = "home";
      saveState();
      render();
      showToast("手机号验证成功，已经连接到共同空间");
      return;
    }

    const existingSpace = result.space || result.user?.space;
    if (existingSpace) {
      applyRemoteSpace(existingSpace);
      state.onboarded = true;
      state.screen = "home";
    } else {
      state.onboarded = false;
      state.screen = "setup";
    }
    saveState();
    render();
  } catch (error) {
    showToast(error.message || "验证码校验失败");
    if (submit) {
      submit.disabled = false;
      submit.textContent = ui.authMode === "join" ? "验证并加入空间" : "验证并继续";
    }
  }
}

function openPageMenu(screen = state.screen) {
  const items = [];
  if (screen === "login" || screen === "welcome") {
    items.push(
      { action: "toast", message: "验证码仅用于手机号归属验证", icon: "bell", title: "验证码说明", sub: "每条验证码都有时效与发送频率限制" },
      { action: "toast", message: "手机号不会展示给第三个人", icon: "us", title: "隐私说明", sub: "手机号只用于登录与双人空间绑定" },
    );
  }
  if (screen === "period") {
    items.push(
      { action: "add-period-record", icon: "calendar", title: "录入本月经期", sub: "手动补充开始与结束日期" },
      { action: "toggle-period-share", icon: "bell", title: "伴侣提醒", sub: state.period.shareWithPartner ? "当前已开启" : "当前仅自己可见" },
    );
  }
  if (screen === "detail") {
    items.push(
      { action: "edit-current-record", icon: "edit", title: "编辑这条记录", sub: "修改标题、日期和可见范围" },
      { action: "delete-current-record", icon: "trash", title: "删除这条记录", sub: "删除后不可恢复", danger: true },
    );
  }
  if (screen === "new") {
    items.push(
      { action: "save-record-draft", icon: "edit", title: "保存草稿", sub: "保留当前填写内容" },
      { action: "clear-record-draft", icon: "trash", title: "清空内容", sub: "重新填写这一条", danger: true },
    );
  }
  if (!["login", "welcome"].includes(screen)) {
    items.push(
      { action: "edit-relationship", icon: "heart", title: "修改在一起日期", sub: "更正纪念日与天数" },
      { action: "share-invite", icon: "share", title: "邀请伴侣", sub: "发送邀请码给她" },
      { nav: "appearance", icon: "palette", title: "主题与外观", sub: "配色与自定义背景" },
      { nav: "privacy", icon: "us", title: "隐私与数据", sub: "账号、数据与解绑" },
    );
  }
  openSheet(`
    <div class="sheet-grabber"></div>
    <div class="sheet-title-row">
      <div><span class="eyebrow">PAGE ACTIONS</span><h2 class="page-title small">页面功能</h2></div>
      <button class="icon-button" type="button" data-action="close-sheet" aria-label="关闭">${iconMarkup("close")}</button>
    </div>
    <div class="page-menu-list">
      ${items
        .map(
          (item) => `<button class="page-menu-item ${item.danger ? "danger" : ""}" type="button"
            ${item.nav ? `data-action="navigate" data-target="${item.nav}"` : `data-action="${item.action}"`}
            ${item.message ? `data-message="${escapeHtml(item.message)}"` : ""}>
            <span class="page-menu-icon">${iconMarkup(item.icon)}</span>
            <span><strong>${item.title}</strong><small>${item.sub}</small></span>
            ${iconMarkup("chevron", "chevron")}
          </button>`,
        )
        .join("")}
    </div>
  `);
}

function openRelationshipSheet() {
  openSheet(`
    <div class="sheet-grabber"></div>
    <h2 class="page-title small">修改你们的信息</h2>
    <form id="relationship-form" class="stack" style="margin-top:16px">
      <div class="profile-grid">
        <div class="field"><label>我的名字</label><input class="input" name="me" value="${escapeHtml(state.profile.me)}" required /></div>
        <div class="field"><label>她的名字</label><input class="input" name="partner" value="${escapeHtml(state.profile.partner)}" required /></div>
      </div>
      <div class="field"><label>在一起的日子</label><input class="input" type="date" name="startDate" value="${escapeHtml(state.profile.startDate)}" required /></div>
      <button class="button full" type="submit">保存并更新天数</button>
    </form>
  `);
}

function openPeriodSheet(entryId = "") {
  const existing = (state.period.records || []).find((item) => item.id === entryId);
  ui.editingPeriodId = existing?.id || null;
  openSheet(`
    <div class="sheet-grabber"></div>
    <h2 class="page-title small">${existing ? "修改这次经期" : "手动录入本月经期"}</h2>
    <p class="muted" style="font-size:11px;line-height:1.6;margin:6px 0 0">例假不规律时，以每一次实际日期为准，不需要等待系统预测。</p>
    <form id="period-entry-form" class="stack" style="margin-top:16px">
      <div class="profile-grid">
        <div class="field"><label>开始日期</label><input class="input" type="date" name="start" value="${escapeHtml(existing?.start || todayIso)}" required /></div>
        <div class="field"><label>结束日期</label><input class="input" type="date" name="end" value="${escapeHtml(existing?.end || todayIso)}" /></div>
      </div>
      <div class="field"><label>症状或备注</label><textarea class="textarea" name="note" style="min-height:88px" placeholder="例如：第一天腹痛，第二天比较疲惫">${escapeHtml(existing?.note || "")}</textarea></div>
      <button class="button full" type="submit">${existing ? "保存修改" : "保存本次记录"}</button>
    </form>
  `);
}

function openCurrentRecordEditor() {
  const record = state.records.find((item) => item.id === ui.selectedRecordId);
  if (!record) return;
  openSheet(`
    <div class="sheet-grabber"></div>
    <h2 class="page-title small">编辑记录</h2>
    <form id="edit-record-form" class="stack" style="margin-top:16px">
      <div class="field"><label>标题</label><input class="input" name="title" value="${escapeHtml(record.title)}" required /></div>
      <div class="field"><label>内容</label><textarea class="textarea" name="text" required>${escapeHtml(record.text)}</textarea></div>
      <div class="profile-grid">
        <div class="field"><label>日期</label><input class="input" type="date" name="date" value="${escapeHtml(record.date)}" /></div>
        <div class="field"><label>可见范围</label><select class="select" name="visibility"><option value="shared" ${record.private ? "" : "selected"}>双方可见</option><option value="private" ${record.private ? "selected" : ""}>仅自己可见</option></select></div>
      </div>
      <button class="button full" type="submit">保存修改</button>
    </form>
  `);
}

function navigate(target, options = {}) {
  if (!target || target === state.screen) return;
  closeSheet();
  const prev = state.screen;
  const oldDock = SCREEN_DOCK[prev];
  if (!options.fromBack && !options.noStack) ui.navStack.push(prev);
  state.screen = target;
  saveState();
  render();
  const newDock = SCREEN_DOCK[target];
  if (
    oldDock !== undefined &&
    newDock !== undefined &&
    oldDock !== newDock &&
    dockRoot &&
    !dockRoot.hidden
  ) {
    animateDock(oldDock, newDock);
  }
  window.scrollTo({ top: 0, behavior: "auto" });
}

function goBack(fallback = "home") {
  const target = ui.navStack.pop() || fallback;
  navigate(target, { fromBack: true });
}

function animateDock(oldIndex, newIndex) {
  const indicator = dockRoot.querySelector(".dock-indicator");
  if (!indicator) return;
  const start = dockItemMetrics(oldIndex);
  const end = dockItemMetrics(newIndex);
  if (!start || !end) return;
  const vertical = Math.abs(end.y - start.y) > Math.abs(end.x - start.x);
  const stretchX = vertical ? 0.84 : 1.2;
  const stretchY = vertical ? 1.16 : 0.84;
  const midX = start.x + (end.x - start.x) * 0.58;
  const midY = start.y + (end.y - start.y) * 0.58;
  indicator.animate(
    [
      {
        transform: `translate(${start.x}px, ${start.y}px) scale(1)`,
        width: `${start.w}px`,
        height: `${start.h}px`,
        borderRadius: "18px",
        offset: 0,
      },
      {
        transform: `translate(${midX}px, ${midY}px) scale(${stretchX}, ${stretchY})`,
        width: `${end.w}px`,
        height: `${end.h}px`,
        borderRadius: vertical ? "22px" : "999px",
        offset: 0.56,
      },
      {
        transform: `translate(${end.x}px, ${end.y}px) scale(1)`,
        width: `${end.w}px`,
        height: `${end.h}px`,
        borderRadius: "18px",
        offset: 1,
      },
    ],
    {
      duration: 560,
      easing: "cubic-bezier(.22,.82,.22,1)",
      fill: "none",
    },
  );
}

function dockItemMetrics(index) {
  const indicator = dockRoot.querySelector(".dock-indicator");
  const item = dockRoot.querySelector(`.dock-item[data-index="${index}"]`);
  if (!indicator || !item) return null;
  const dockRect = dockRoot.getBoundingClientRect();
  const itemRect = item.getBoundingClientRect();
  return {
    x: itemRect.left - dockRect.left,
    y: itemRect.top - dockRect.top,
    w: itemRect.width,
    h: itemRect.height,
  };
}

function positionDockIndicator(index) {
  const indicator = dockRoot.querySelector(".dock-indicator");
  const metrics = dockItemMetrics(index);
  if (!indicator || !metrics) return;
  indicator.style.setProperty("--indicator-x", `${metrics.x}px`);
  indicator.style.setProperty("--indicator-y", `${metrics.y}px`);
  indicator.style.setProperty("--indicator-w", `${metrics.w}px`);
  indicator.style.setProperty("--indicator-h", `${metrics.h}px`);
}

function bindDynamicUI() {
  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      const rect = card.getBoundingClientRect();
      const px = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
      card.style.setProperty("--spot-x", `${px * 100}%`);
      card.style.setProperty("--spot-y", `${py * 100}%`);
      card.style.setProperty("--ry", `${(px - 0.5) * 7}deg`);
      card.style.setProperty("--rx", `${(0.5 - py) * 7}deg`);
      card.classList.add("is-spotlight");
    });
    card.addEventListener("pointerleave", () => {
      card.classList.remove("is-spotlight");
      card.style.setProperty("--ry", "0deg");
      card.style.setProperty("--rx", "0deg");
    });
  });

  const searchInput = document.getElementById("search-input");
  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      ui.searchQuery = event.target.value;
      const results = document.getElementById("search-results");
      if (results) results.innerHTML = searchResultsMarkup(searchRecords(ui.searchQuery));
    });
  }
}

document.addEventListener("click", (event) => {
  const actionEl = event.target.closest("[data-action]");
  if (!actionEl) return;
  const action = actionEl.dataset.action;

  switch (action) {
    case "navigate":
      if (actionEl.dataset.date) {
        ui.selectedCalendarDate = actionEl.dataset.date;
        ui.photoMedia = null;
        ui.photoPreviewUrl = "";
      }
      navigate(actionEl.dataset.target);
      break;
    case "dock":
      navigate(actionEl.dataset.target);
      break;
    case "auth-mode":
      ui.authMode = actionEl.dataset.mode === "join" ? "join" : "create";
      ui.otpSent = false;
      ui.otpPhone = "";
      ui.otpSending = false;
      ui.otpError = "";
      render();
      break;
    case "send-code":
      sendLoginCode();
      break;
    case "open-page-menu":
      openPageMenu(actionEl.dataset.screen || state.screen);
      break;
    case "close-sheet":
      closeSheet();
      break;
    case "copy-invite":
      navigator.clipboard
        ?.writeText(state.profile.inviteCode || "")
        .then(() => showToast("邀请码已复制"))
        .catch(() => showToast(`邀请码：${state.profile.inviteCode}`));
      break;
    case "share-invite": {
      const text = `来加入我们的「羊橙日记」空间吧。打开 ${window.YANGCHENG_CONFIG?.inviteDomain || location.href}，选择“使用邀请码加入”，邀请码：${state.profile.inviteCode}`;
      if (navigator.share) {
        navigator.share({ title: "羊橙日记邀请", text }).catch(() => {});
      } else {
        navigator.clipboard
          ?.writeText(text)
          .then(() => showToast("邀请内容已复制，可以发给她"))
          .catch(() => showToast(`邀请码：${state.profile.inviteCode}`));
      }
      break;
    }
    case "edit-relationship":
      openRelationshipSheet();
      break;
    case "add-period-record":
      openPeriodSheet();
      break;
    case "edit-period-record":
      openPeriodSheet(actionEl.dataset.id);
      break;
    case "delete-period-record":
      if (confirm("确定删除这次例假记录吗？")) {
        state.period.records = (state.period.records || []).filter(
          (item) => item.id !== actionEl.dataset.id,
        );
        const latest = sortedPeriodRecords()[0];
        if (latest) state.period.lastStart = latest.start;
        saveState();
        render();
        showToast("记录已删除");
      }
      break;
    case "pick-background":
      backgroundPicker.value = "";
      backgroundPicker.click();
      break;
    case "remove-background":
      state.settings.backgroundMediaId = "";
      state.settings.backgroundUrl = "";
      saveState();
      render();
      showToast("自定义背景已移除");
      break;
    case "select-theme":
      state.settings.theme = actionEl.dataset.theme || "porcelain";
      saveState();
      applyTheme();
      render();
      showToast("页面风格已保存");
      break;
    case "remove-photo":
      ui.photoMedia = null;
      ui.photoPreviewUrl = "";
      render();
      break;
    case "edit-current-record":
      openCurrentRecordEditor();
      break;
    case "delete-current-record": {
      const record = state.records.find((item) => item.id === ui.selectedRecordId);
      if (!record) break;
      if (confirm(`确定删除“${record.title}”吗？`)) {
        state.records = state.records.filter((item) => item.id !== record.id);
        ui.selectedRecordId = state.records[0]?.id || null;
        state.screen = "timeline";
        saveState();
        render();
        showToast("记录已删除");
      }
      break;
    }
    case "save-record-draft":
      ui.recordDraft = {
        title: document.getElementById("record-title")?.value || "",
        text: document.getElementById("record-text")?.value || "",
        date: document.getElementById("record-date")?.value || todayIso,
        visibility:
          document.getElementById("record-visibility")?.value || "shared",
      };
      closeSheet();
      showToast("草稿已保存在当前设备");
      break;
    case "clear-record-draft":
      ui.recordDraft = null;
      ui.photoMedia = null;
      ui.photoPreviewUrl = "";
      closeSheet();
      render();
      showToast("已清空当前填写");
      break;
    case "unbind-space":
      if (confirm("确定退出并解绑当前情侣空间吗？本机记录会保留，但将无法继续同步。")) {
        if (CoupleApi.isConfigured()) {
          CoupleApi.leaveSpace().catch(() => {});
        }
        CoupleApi.saveSession(null);
        state.onboarded = false;
        state.profile.spaceId = "";
        state.profile.inviteCode = "";
        state.screen = "login";
        saveState({ skipSync: true });
        render();
        showToast("已经退出共同空间");
      }
      break;
    case "complete-onboarding":
      state.onboarded = true;
      state.screen = "home";
      saveState();
      render();
      showToast("共同空间已经准备好");
      break;
    case "toast":
      showToast(actionEl.dataset.message || "已完成");
      break;
    case "poke":
      showToast(`已经戳了${state.profile.partner}一下：想你啦`);
      break;
    case "toggle-memory": {
      const card = actionEl.closest(".memory-card");
      if (!card) break;
      const expanded = card.classList.toggle("is-expanded");
      card.setAttribute("aria-expanded", String(expanded));
      break;
    }
    case "open-record":
      ui.selectedRecordId = actionEl.dataset.id;
      navigate("detail");
      break;
    case "like-record": {
      const record = state.records.find((item) => item.id === actionEl.dataset.id);
      if (!record) break;
      record.liked = !record.liked;
      record.likes = Math.max(0, (record.likes || 0) + (record.liked ? 1 : -1));
      saveState();
      render();
      break;
    }
    case "select-tag":
      document.querySelectorAll("[data-action='select-tag']").forEach((item) => item.classList.remove("active"));
      actionEl.classList.add("active");
      document.getElementById("selected-tag").value = actionEl.dataset.value;
      break;
    case "select-mood":
      document.querySelectorAll("[data-action='select-mood']").forEach((item) => item.classList.remove("active"));
      actionEl.classList.add("active");
      document.getElementById("selected-mood").value = actionEl.dataset.value;
      break;
    case "pick-photo":
      photoPicker.value = "";
      photoPicker.click();
      break;
    case "calendar-prev":
      ui.calendarDate = new Date(
        ui.calendarDate.getFullYear(),
        ui.calendarDate.getMonth() - 1,
        1,
      );
      render();
      break;
    case "calendar-next":
      ui.calendarDate = new Date(
        ui.calendarDate.getFullYear(),
        ui.calendarDate.getMonth() + 1,
        1,
      );
      render();
      break;
    case "calendar-select":
      ui.selectedCalendarDate = actionEl.dataset.date;
      render();
      break;
    case "toggle-prep":
      state.anniversaryChecklist[Number(actionEl.dataset.index)].done =
        !state.anniversaryChecklist[Number(actionEl.dataset.index)].done;
      saveState();
      render();
      break;
    case "toggle-wish-task": {
      const wish = state.plans[0];
      if (!wish) break;
      wish.tasks[Number(actionEl.dataset.index)].done =
        !wish.tasks[Number(actionEl.dataset.index)].done;
      wish.progress = wish.tasks.filter((item) => item.done).length;
      saveState();
      render();
      break;
    }
    case "toggle-care":
      state.period.care[Number(actionEl.dataset.index)].done =
        !state.period.care[Number(actionEl.dataset.index)].done;
      saveState();
      render();
      break;
    case "toggle-period-share":
      state.period.shareWithPartner = !state.period.shareWithPartner;
      saveState();
      render();
      break;
    case "period-start":
      state.period.lastStart = todayIso;
      state.period.records = state.period.records || [];
      state.period.records.push({
        id: `period-${Date.now()}`,
        start: todayIso,
        end: todayIso,
        note: "今天开始",
      });
      saveState();
      render();
      showToast("已经记录这次开始");
      break;
    case "symptom":
      showToast(`今日症状：${state.period.symptoms.join("、") || "未记录"}`);
      break;
    case "toggle-setting":
      state.settings[actionEl.dataset.key] = !state.settings[actionEl.dataset.key];
      saveState();
      render();
      break;
    case "next-question":
      ui.dailyIndex = (ui.dailyIndex + 1) % DAILY_QUESTIONS.length;
      render();
      break;
    case "set-question":
      ui.dailyIndex = Number(actionEl.dataset.index);
      render();
      break;
    case "export-data":
      exportData();
      break;
    case "reset-app":
      if (confirm("确定清除本机所有记录并重新开始吗？")) {
        localStorage.removeItem(STORAGE_KEY);
        state = createInitialState();
        ui = {
          selectedRecordId: null,
          calendarDate: new Date(),
          selectedCalendarDate: todayIso,
          dailyIndex: 0,
          authMode: "create",
          otpSent: false,
          otpPhone: "",
          otpCooldown: 0,
          otpSending: false,
          otpError: "",
          photoMedia: null,
          photoPreviewUrl: "",
          recordDraft: null,
          editingPeriodId: null,
          searchQuery: "",
          navStack: [],
          sheet: null,
        };
        render();
      }
      break;
    case "add-anniversary":
      openAnniversarySheet();
      break;
    case "add-plan":
      openPlanSheet();
      break;
    case "add-wish-task":
      openWishTaskSheet();
      break;
    case "complete-wish":
      completeWishAsMemory();
      break;
    default:
      break;
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const card = event.target.closest?.("[data-action='toggle-memory']");
  if (!card) return;
  event.preventDefault();
  card.click();
});

async function compressedImageBlob(file, maxEdge = 1800) {
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = objectUrl;
    });
    const ratio = Math.min(1, maxEdge / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * ratio));
    canvas.height = Math.max(1, Math.round(image.height * ratio));
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob || file), "image/jpeg", 0.86);
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

photoPicker.addEventListener("change", async () => {
  const file = photoPicker.files?.[0];
  if (!file) return;
  const isVideo = file.type.startsWith("video/");
  if (isVideo && file.size > 30 * 1024 * 1024) {
    showToast("视频请控制在 30MB 以内");
    return;
  }
  try {
    const blob = isVideo ? file : await compressedImageBlob(file);
    const media = await saveMediaBlob(blob, isVideo ? "video" : "image", file.name);
    if (ui.photoPreviewUrl) URL.revokeObjectURL(ui.photoPreviewUrl);
    ui.photoMedia = media;
    ui.photoPreviewUrl = URL.createObjectURL(blob);
    render();
    showToast(isVideo ? "视频已添加，将自动铺满画面" : "照片已添加，将自动适配画面");
  } catch {
    showToast("媒体文件读取失败，请换一个文件");
  }
});

backgroundPicker.addEventListener("change", async () => {
  const file = backgroundPicker.files?.[0];
  if (!file) return;
  try {
    const blob = await compressedImageBlob(file, 2200);
    const media = await saveMediaBlob(blob, "image", file.name);
    state.settings.backgroundMediaId = media.id;
    state.settings.backgroundUrl = media.remoteUrl || "";
    saveState();
    render();
    showToast("背景照片已保存并应用");
  } catch {
    showToast("背景照片读取失败，请重试");
  }
});

function syncKeyboardState() {
  const active = document.activeElement;
  const editing = ["INPUT", "TEXTAREA", "SELECT"].includes(active?.tagName);
  document.body.classList.toggle("keyboard-open", editing);
}

document.addEventListener("focusin", (event) => {
  if (!["INPUT", "TEXTAREA", "SELECT"].includes(event.target?.tagName)) return;
  syncKeyboardState();
  setTimeout(() => {
    event.target.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 280);
});

document.addEventListener("focusout", () => {
  setTimeout(syncKeyboardState, 120);
});

window.visualViewport?.addEventListener("resize", syncKeyboardState);
window.visualViewport?.addEventListener("scroll", syncKeyboardState);

document.addEventListener("submit", async (event) => {
  const form = event.target;
  event.preventDefault();
  const data = new FormData(form);

  if (form.id === "login-form") {
    await handleLogin(form);
    return;
  }

  if (form.id === "setup-form") {
    const me = String(data.get("me") || "").trim();
    const partner = String(data.get("partner") || "").trim();
    const startDate = String(data.get("startDate") || "");
    if (!me || !partner || !startDate) {
      showToast("请完整填写名字和在一起日期");
      return;
    }
    state.profile.me = me;
    state.profile.partner = partner;
    state.profile.startDate = startDate;
    try {
      if (CoupleApi.isConfigured()) {
        const created = await CoupleApi.createSpace(
          { me, partner, startDate, phone: state.profile.phone },
          state.profile.inviteCode,
        );
        applyRemoteSpace(created.space || created);
      } else {
        const random = new Uint8Array(4);
        crypto.getRandomValues(random);
        state.profile.inviteCode = Array.from(random)
          .map((value) => (value % 36).toString(36))
          .join("")
          .toUpperCase();
        state.profile.spaceId = state.profile.spaceId || `preview-space-${Date.now()}`;
      }
      state.screen = "invite";
      saveState();
      render();
    } catch (error) {
      showToast(error.message || "共同空间创建失败");
    }
    return;
  }

  if (form.id === "relationship-form") {
    state.profile.me = String(data.get("me") || "").trim();
    state.profile.partner = String(data.get("partner") || "").trim();
    state.profile.startDate = String(data.get("startDate") || state.profile.startDate);
    closeSheet();
    saveState();
    render();
    showToast("在一起日期已经更新");
    return;
  }

  if (form.id === "period-entry-form") {
    const start = String(data.get("start") || "");
    const end = String(data.get("end") || "");
    const note = String(data.get("note") || "").trim();
    if (!start) {
      showToast("请选择开始日期");
      return;
    }
    const next = {
      id: ui.editingPeriodId || `period-${Date.now()}`,
      start,
      end,
      note,
    };
    const records = state.period.records || [];
    const index = records.findIndex((item) => item.id === next.id);
    if (index >= 0) records[index] = next;
    else records.push(next);
    state.period.records = records;
    state.period.lastStart = sortedPeriodRecords()[0]?.start || start;
    ui.editingPeriodId = null;
    closeSheet();
    saveState();
    render();
    showToast(index >= 0 ? "本次经期记录已更新" : "本月经期记录已保存");
    return;
  }

  if (form.id === "edit-record-form") {
    const record = state.records.find((item) => item.id === ui.selectedRecordId);
    if (!record) return;
    record.title = String(data.get("title") || "").trim();
    record.text = String(data.get("text") || "").trim();
    record.date = String(data.get("date") || record.date);
    record.private = data.get("visibility") === "private";
    closeSheet();
    saveState();
    render();
    showToast("记录已经更新");
    return;
  }

  if (form.id === "record-form") {
    const title = String(data.get("title") || "").trim();
    const text = String(data.get("text") || "").trim();
    if (!title || !text) {
      showToast("先写下标题和内容");
      return;
    }
    const record = {
      id: `record-${Date.now()}`,
      date: String(data.get("date") || todayIso),
      title,
      text,
      mood: String(data.get("mood") || "平静"),
      tag: String(data.get("tag") || "日常"),
      color: RECORD_COLORS[state.records.length % RECORD_COLORS.length],
      photo: "",
      mediaId: ui.photoMedia?.id || "",
      mediaType: ui.photoMedia?.kind || "",
      mediaUrl: ui.photoMedia?.remoteUrl || "",
      private: data.get("visibility") === "private",
      likes: 0,
      comments: [],
    };
    state.records.push(record);
    ui.selectedRecordId = record.id;
    ui.photoMedia = null;
    ui.photoPreviewUrl = "";
    ui.recordDraft = null;
    state.screen = "timeline";
    saveState();
    render();
    showToast("已经保存到时光");
    return;
  }

  if (form.id === "comment-form") {
    const record = state.records.find((item) => item.id === form.dataset.id);
    const text = String(data.get("comment") || "").trim();
    if (!record || !text) return;
    record.comments.push({ author: state.profile.me, text });
    saveState();
    render();
    showToast("回应已经留下");
    return;
  }

  if (form.id === "daily-form") {
    const question = DAILY_QUESTIONS[ui.dailyIndex % DAILY_QUESTIONS.length];
    const answer = String(data.get("answer") || "").trim();
    if (!answer) {
      showToast("先写下你的回答");
      return;
    }
    state.dailyAnswers[question] = {
      me: answer,
      partner: state.dailyAnswers[question]?.partner || "",
    };
    saveState();
    render();
    showToast("回答已经保存");
    return;
  }

  if (form.id === "search-form") return;

  if (form.id === "anniversary-form") {
    const title = String(data.get("title") || "").trim();
    const date = String(data.get("date") || "");
    if (!title || !date) return;
    state.anniversaries.push({
      id: `ann-${Date.now()}`,
      title,
      date,
      repeat: "yearly",
      note: "认真准备，也认真陪伴。",
    });
    closeSheet();
    saveState();
    render();
    showToast("纪念日已经添加");
    return;
  }

  if (form.id === "plan-form") {
    const title = String(data.get("title") || "").trim();
    const date = String(data.get("date") || "");
    if (!title || !date) return;
    state.plans.unshift({
      id: `wish-${Date.now()}`,
      title,
      date,
      budget: String(data.get("budget") || "0"),
      progress: 0,
      total: 3,
      note: String(data.get("note") || ""),
      tasks: [
        { done: false, text: "确认时间和地点", owner: "一起" },
        { done: false, text: "准备需要带的东西", owner: state.profile.partner },
        { done: false, text: "留一张照片", owner: state.profile.me },
      ],
    });
    closeSheet();
    state.screen = "plans";
    saveState();
    render();
    showToast("新计划已经加入");
    return;
  }

  if (form.id === "wish-task-form") {
    const wish = state.plans[0];
    const text = String(data.get("task") || "").trim();
    if (!wish || !text) return;
    wish.tasks.push({ done: false, text, owner: "一起" });
    wish.total = wish.tasks.length;
    closeSheet();
    saveState();
    render();
    showToast("准备事项已添加");
  }
});

document.addEventListener("input", (event) => {
  if (event.target.id === "background-blur") {
    state.settings.backgroundBlur = Number(event.target.value);
    const label = document.getElementById("background-blur-value");
    if (label) label.textContent = `${event.target.value}px`;
    applyTheme();
    saveState();
    return;
  }
  if (event.target.id !== "search-input") return;
  ui.searchQuery = event.target.value;
  const results = document.getElementById("search-results");
  if (results) results.innerHTML = searchResultsMarkup(searchRecords(ui.searchQuery));
});

function openAnniversarySheet() {
  openSheet(`
    <div class="sheet-grabber"></div>
    <h2 class="page-title small">添加一个纪念日</h2>
    <form id="anniversary-form" class="stack" style="margin-top:16px">
      <div class="field"><label>名称</label><input class="input" name="title" placeholder="例如：第一次一起旅行" required /></div>
      <div class="field"><label>日期</label><input class="input" type="date" name="date" value="${todayIso}" required /></div>
      <button class="button full" type="submit">保存纪念日</button>
    </form>
  `);
}

function openPlanSheet() {
  openSheet(`
    <div class="sheet-grabber"></div>
    <h2 class="page-title small">写下一个共同计划</h2>
    <form id="plan-form" class="stack" style="margin-top:16px">
      <div class="field"><label>想一起做什么</label><input class="input" name="title" placeholder="例如：一起去看海" required /></div>
      <div class="profile-grid">
        <div class="field"><label>目标日期</label><input class="input" type="date" name="date" value="${toIso(addDays(new Date(), 14))}" /></div>
        <div class="field"><label>预算</label><input class="input" name="budget" inputmode="decimal" placeholder="1200" /></div>
      </div>
      <div class="field"><label>备注</label><textarea class="textarea" name="note" style="min-height:90px" placeholder="想留下怎样的体验？"></textarea></div>
      <button class="button full" type="submit">加入愿望清单</button>
    </form>
  `);
}

function openWishTaskSheet() {
  openSheet(`
    <div class="sheet-grabber"></div>
    <h2 class="page-title small">添加准备事项</h2>
    <form id="wish-task-form" class="stack" style="margin-top:16px">
      <div class="field"><label>事项</label><input class="input" name="task" placeholder="例如：准备一张明信片" required /></div>
      <button class="button full" type="submit">添加</button>
    </form>
  `);
}

function completeWishAsMemory() {
  const wish = state.plans[0];
  if (!wish) return;
  state.records.unshift({
    id: `record-${Date.now()}`,
    date: todayIso,
    title: wish.title,
    text: wish.note || "计划完成了，我们把这一天留了下来。",
    mood: "开心",
    tag: "旅行",
    color: "blue",
    photo: "",
    private: false,
    likes: 0,
    comments: [{ author: state.profile.partner, text: "说好了，下次还要一起。" }],
  });
  ui.selectedRecordId = state.records[0].id;
  state.screen = "detail";
  saveState();
  render();
  showToast("计划已经转为一条共同回忆");
}

function exportData() {
  const payload = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      app: "羊子和橙子的日记",
      version: "2.2.3",
      data: state,
    },
    null,
    2,
  );
  if (window.AndroidApp?.exportData) {
    window.AndroidApp.exportData(payload, `羊橙日记-${todayIso}.json`);
    showToast("备份已导出到应用文件目录");
    return;
  }
  const blob = new Blob([payload], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `羊橙日记-${todayIso}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
  showToast("备份文件已生成");
}

window.handleAndroidBack = () => {
  if (ui.sheet) {
    closeSheet();
    return true;
  }
  if (state.screen !== "home") {
    if (MAIN_SCREENS.has(state.screen)) {
      navigate("home", { noStack: true });
    } else {
      goBack();
    }
    return true;
  }
  return false;
};

if (
  "serviceWorker" in navigator &&
  location.protocol.startsWith("http") &&
  !["127.0.0.1", "localhost"].includes(location.hostname)
) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

navigator.storage?.persist?.().catch(() => {});

let dockResizeFrame = 0;
window.addEventListener("resize", () => {
  cancelAnimationFrame(dockResizeFrame);
  dockResizeFrame = requestAnimationFrame(() => {
    if (!MAIN_SCREENS.has(state.screen) || dockRoot.hidden) return;
    positionDockIndicator(SCREEN_DOCK[state.screen] ?? 0);
  });
});

async function bootstrapApp() {
  const session = CoupleApi.session();
  if (session?.user) applySessionUser(session.user);
  if (session?.token && CoupleApi.isConfigured()) {
    try {
      const remote = await CoupleApi.getSpace();
      applyRemoteSpace(remote.space || remote);
      lastRemoteUpdatedAt = String((remote.space || remote)?.updatedAt || "");
      if (state.profile.spaceId) {
        state.onboarded = true;
        state.screen = state.screen === "welcome" || state.screen === "login" ? "home" : state.screen;
      }
    } catch {
      // A verified account may still be creating its first shared space.
    }
  }
  if (state.onboarded && hasAuthenticatedSession() && state.screen === "welcome") {
    state.screen = "home";
  }
  render();
}

bootstrapApp();

let lastRemoteUpdatedAt = "";
setInterval(async () => {
  if (!CoupleApi.isConfigured() || !hasAuthenticatedSession()) return;
  if (ui.sheet || ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
  try {
    const remote = await CoupleApi.getSpace();
    const space = remote.space || remote;
    if (!space?.updatedAt || space.updatedAt === lastRemoteUpdatedAt) return;
    lastRemoteUpdatedAt = String(space.updatedAt);
    applyRemoteSpace(space);
    saveState({ skipSync: true });
    render();
  } catch {
    // Keep the current view while the network is temporarily unavailable.
  }
}, 15000);
