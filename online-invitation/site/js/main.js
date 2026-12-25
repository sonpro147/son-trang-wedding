const $ = (selector) => document.querySelector(selector);
const siteBase = new URL("../", document.currentScript.src);
const siteUrl = (value) => new URL(value, siteBase).href;
const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const soundButton = $("#soundToggle");
const player = $("#backgroundMusic");
const musicChoice = $("#musicChoice");
const welcome = $("#welcome");
const main = $("#invitation");
const pad = (value) => String(value).padStart(2, "0");
// A saved pixel offset can point to the wrong section after a viewport change.
if (location.hash) history.scrollRestoration = "manual";

function externalLink(value) {
  try {
    const url = new URL(value);
    if (["http:", "https:"].includes(url.protocol)) return url.href;
  } catch {}
  return "";
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 3800);
}

function petalLayer() {
  if (reducedMotion.matches) return;
  const petals = $("#petals");
  for (let index = 0; index < 32; index++) {
    const piece = element("span");
    piece.style.setProperty("--x", (index + Math.random()) * 100 / 32 + "%");
    piece.style.setProperty("--period", 19 + Math.random() * 14 + "s");
    piece.style.setProperty("--delay", -Math.random() * 32 + "s");
    piece.style.setProperty("--size", 8 + Math.random() * 9 + "px");
    piece.style.setProperty("--strength", .21 + Math.random() * .25);
    piece.innerHTML = index % 4 === 0 ? '<svg><use href="#heart"/></svg>' : "<i></i>";
    petals.append(piece);
  }
}

const musicVolume = .46;
const openingDelayMs = 1500, openingFadeMs = 3000;
const toggleFadeMs = 500;
let musicTimer, fadeFrame, context, gain, musicWanted = false;

function reflectPlayback() {
  soundButton.setAttribute("aria-pressed", String(musicWanted));
  soundButton.setAttribute("aria-label", musicWanted ? "Tắt nhạc" : "Bật nhạc");
  soundButton.title = soundButton.getAttribute("aria-label");
}

function prepareMusic() {
  // Use a gain node for local files on phones that ignore HTMLMediaElement.volume.
  if (!context && window.AudioContext && new URL(player.src).origin === location.origin) {
    try {
      context = new AudioContext();
      const level = context.createGain();
      level.gain.value = 0;
      context.createMediaElementSource(player).connect(level);
      level.connect(context.destination);
      gain = level.gain;
    } catch {
      // The media element can also play without Web Audio.
    }
  }
  if (gain && context.state !== "running") context.resume().catch(() => {});
}
function fadeMusic(target, duration) {
  cancelAnimationFrame(fadeFrame);
  const from = gain ? gain.value : player.volume;
  if (gain) {
    const now = context.currentTime;
    // A tap during the fade-in must start fading out at the current level.
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(from, now);
    if (duration) gain.linearRampToValueAtTime(target, now + duration / 1000);
    else gain.setValueAtTime(target, now);
  } else if (!duration) {
    player.volume = target;
  } else {
    const start = performance.now();
    function step(now) {
      const fraction = Math.max(0, Math.min(1, (now - start) / duration));
      player.volume = from + (target - from) * fraction;
      if (fraction < 1) fadeFrame = requestAnimationFrame(step);
    }
    fadeFrame = requestAnimationFrame(step);
  }
}

function pauseMusic() {
  clearTimeout(musicTimer);
  player.pause();
  fadeMusic(0, 0);
}

function playMusic({ opening = false } = {}) {
  musicWanted = true;
  reflectPlayback();
  prepareMusic();
  clearTimeout(musicTimer);
  // Reverse an unfinished fade-out without interrupting the track.
  if (!player.paused) return fadeMusic(musicVolume, toggleFadeMs);
  fadeMusic(0, 0);
  async function start() {
    if (!musicWanted || document.hidden) return;
    try {
      await player.play();
      if (musicWanted && !player.paused) fadeMusic(musicVolume, opening ? openingFadeMs : toggleFadeMs);
    } catch (error) {
      if (error.name === "AbortError") return;
      musicWanted = false;
      reflectPlayback();
      showToast(error.name === "NotAllowedError" ? "Chạm nút nhạc để phát." : "Không phát được nhạc nền.");
    }
  }
  if (!opening) return start();
  // Unlock playback in the opening tap, then hold until the envelope has lifted.
  player.play().catch(() => {});
  player.pause();
  musicTimer = setTimeout(start, openingDelayMs);
}
soundButton.addEventListener("click", () => {
  if (!musicWanted) return playMusic();
  musicWanted = false;
  reflectPlayback();
  if (player.paused) return pauseMusic();
  fadeMusic(0, toggleFadeMs);
  musicTimer = setTimeout(pauseMusic, toggleFadeMs);
});
musicChoice.addEventListener("click", () => {
  musicChoice.setAttribute("aria-pressed", String(musicChoice.getAttribute("aria-pressed") !== "true"));
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseMusic();
  else if (musicWanted) playMusic();
});

function setUpToolbar() {
  const toolbar = $(".toolbar");
  const links = [...toolbar.querySelectorAll("a:not([hidden])")];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  const toggle = $("#scrollToggle");
  const atEnd = () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
  let active;

  function highlight() {
    // Follow the reading position above the mobile bar, including the cover and footer.
    const bar = toolbar.getBoundingClientRect();
    const height = bar.width > bar.height ? bar.top : window.innerHeight;
    let index = links.length - 1;
    if (!atEnd()) {
      while (index > 0 && sections[index].getBoundingClientRect().top > height * .42) index--;
    }
    if (active === links[index]) return;
    active?.removeAttribute("aria-current");
    active = links[index];
    active.setAttribute("aria-current", "location");
  }
  highlight();
  window.addEventListener("resize", highlight);
  new ResizeObserver(highlight).observe(main);

  // User input pauses motion. Only the explicit switch disables future restarts.
  const idleMs = 4000, speed = 24;
  let enabled = !reducedMotion.matches, timer, frame, y, last;
  const pointers = new Set();
  function blocked() {
    return !enabled || document.hidden || pointers.size || atEnd()
      || document.querySelector("dialog[open], .map-toggle[aria-expanded=true]");
  }
  function pause() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    frame = null;
    toggle.classList.remove("moving");
  }
  function advance(now) {
    if (blocked() || Math.abs(window.scrollY - y) > 2) return schedule();
    // Accumulate fractional pixels even at high refresh rates.
    y += Math.max(0, Math.min(80, now - last)) * speed / 1000;
    last = now;
    window.scrollTo({ top: y, behavior: "instant" });
    frame = requestAnimationFrame(advance);
  }
  function start() {
    if (blocked()) return;
    y = window.scrollY;
    last = performance.now();
    toggle.classList.add("moving");
    frame = requestAnimationFrame(advance);
  }
  function schedule() {
    pause();
    if (!blocked()) timer = setTimeout(start, idleMs);
  }
  function setEnabled(value) {
    enabled = value;
    toggle.setAttribute("aria-pressed", String(value));
    toggle.title = value ? "Tắt tự cuộn" : "Bật tự cuộn";
    toggle.setAttribute("aria-label", toggle.title);
    toggle.querySelector("use").setAttribute("href", value ? "#pause" : "#down");
    toggle.querySelector("span").textContent = value ? "Tắt cuộn" : "Tự cuộn";
    schedule();
  }
  window.addEventListener("scroll", () => {
    highlight();
    // Native scrolling may continue by inertia after touchend.
    if (frame == null || Math.abs(window.scrollY - y) > 2) schedule();
  }, { passive: true });
  window.addEventListener("pointerdown", e => {
    pointers.add(e.pointerId);
    pause();
  }, { passive: true });
  for (const event of ["pointerup", "pointercancel"]) {
    window.addEventListener(event, e => {
      pointers.delete(e.pointerId);
      schedule();
    }, { passive: true });
  }
  for (const event of ["wheel", "keydown", "click", "hashchange", "pageshow"]) {
    window.addEventListener(event, schedule, { passive: true });
  }
  for (const dialog of document.querySelectorAll("dialog")) dialog.addEventListener("close", schedule);
  document.addEventListener("visibilitychange", () => {
    pointers.clear();
    schedule();
  });
  window.addEventListener("pagehide", pause);
  reducedMotion.addEventListener?.("change", () => setEnabled(!reducedMotion.matches));
  toggle.addEventListener("click", () => {
    setEnabled(!enabled);
    if (enabled && atEnd()) window.scrollTo({ top: 0, behavior: "instant" });
  });
  setEnabled(enabled);
}

function showInvitation(target) {
  const animate = !target && !reducedMotion.matches;
  if (!animate) welcome.hidden = true;
  else {
    // Crossfade the moving letter and the first page instead of swapping on a blank frame.
    welcome.inert = true;
    welcome.classList.add("opening");
    const finish = () => {
      welcome.hidden = true;
      main.classList.remove("arriving");
    };
    Promise.allSettled(welcome.getAnimations({ subtree: true }).map(animation => animation.finished)).then(finish);
  }
  document.body.classList.remove("sealed");
  main.inert = false;
  soundButton.hidden = !player.hasAttribute("src");
  if (animate) main.classList.add("arriving");
  if (target) {
    target.scrollIntoView({ behavior: "instant" });
  } else {
    window.scrollTo({ top: 0, behavior: "instant" });
    $("#home").focus({ preventScroll: true });
  }
  setUpToolbar();
}

function linkedSection() {
  const section = document.getElementById(location.hash.slice(1));
  return section?.matches("main > section:not([hidden])") ? section : null;
}

function setUpCover(content) {
  const hero = $("#heroImage");
  if (content.hero?.photoUrl) {
    hero.src = siteUrl(content.hero.photoUrl);
    hero.alt = content.hero.photoAlt || "Ảnh cưới";
    $("#heroPhoto").classList.add("has-photo");
  } else {
    hero.src = siteUrl("assets/portrait.webp");
    hero.alt = "Minh họa đôi uyên ương mặc áo dài dưới cành đào";
  }

  if (content.music?.url) {
    player.src = siteUrl(content.music.url);
    musicChoice.hidden = false;
  }
  const section = linkedSection();
  if (section) {
    showInvitation(section);
    return;
  }
  window.addEventListener("hashchange", () => {
    const target = linkedSection();
    if (!welcome.hidden && target) showInvitation(target);
  });

  const unseal = $("#unseal");
  unseal.disabled = false;
  function openCard() {
    if (unseal.disabled) return;
    unseal.disabled = true;
    if (!musicChoice.hidden && musicChoice.getAttribute("aria-pressed") === "true") playMusic({ opening: true });
    showInvitation();
  }
  unseal.addEventListener("click", openCard);
  $(".letter").addEventListener("click", openCard);
}

function mapUrl(place) {
  const query = place?.mapQuery?.trim() || place?.address?.trim();
  return externalLink(place?.mapLink) || (query ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query) : "");
}

function showAddress(node, value = "") {
  const address = value.trim();
  const split = address.search(/,\s*(?:xã|phường|thị trấn)\s/iu);
  if (split < 0) {
    node.textContent = address;
    return;
  }
  node.replaceChildren(address.slice(0, split + 1), document.createElement("br"), address.slice(split + 1).trim());
}

function renderDirections(locations) {
  const directions = $("#directions");
  for (const place of [locations.groom, locations.bride]) {
    if (!place || !mapUrl(place)) continue;
    const card = $("#mapCard").content.firstElementChild.cloneNode(true);
    card.querySelector("h3").textContent = place.title || "";
    showAddress(card.querySelector("p"), place.address);
    const link = card.querySelector("a");
    link.href = mapUrl(place);
    link.setAttribute("aria-label", "Chỉ đường đến " + place.title);
    const button = card.querySelector("button");
    const slot = card.querySelector(".map-slot");
    const query = place.mapQuery?.trim() || place.address;
    button.hidden = !query;
    button.addEventListener("click", () => {
      if (!slot.childElementCount) {
        const frame = element("iframe");
        frame.title = "Bản đồ " + place.title;
        frame.allowFullscreen = true;
        frame.src = "https://maps.google.com/maps?q=" + encodeURIComponent(query) + "&output=embed";
        slot.append(frame);
      }
      slot.hidden = !slot.hidden;
      button.setAttribute("aria-expanded", String(!slot.hidden));
      button.textContent = slot.hidden ? "Xem bản đồ" : "Thu bản đồ";
    });
    directions.append(card);
  }
  $("#maps").hidden = $("#mapsNav").hidden = !directions.childElementCount;
}

// Keep the free-text date field usable even if an editor changes its format.
function parseEvent(date) {
  const match = date?.trim().match(/^(?:(\d{1,2}[:hH]\d{2})\s*[·,–-]?\s*)?(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return null;
  const [, time, day, month, year] = match;
  const value = new Date(+year, +month - 1, +day, 12);
  if (value.getMonth() + 1 !== +month || value.getDate() !== +day) return null;
  return { time, value, day: pad(day), month: pad(month), year };
}

function renderEvents(events) {
  const list = $("#eventGrid");
  let lastDate, group;
  for (const event of events.filter(item => item?.label)) {
    const parsed = parseEvent(event.date);
    const key = parsed && [parsed.year, parsed.month, parsed.day, event.lunarDate].join("-");
    if (!key || key !== lastDate) {
      group = element("div", "day");
      if (parsed) {
        const head = element("div", "dateline");
        const dayName = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"][parsed.value.getDay()];
        head.append(element("span", "", dayName), element("b", "", parsed.day), element("span", "", parsed.month + " / " + parsed.year));
        group.append(head);
      } else {
        group.append(element("strong", "", event.date));
      }
      if (event.lunarDate) group.append(element("p", "lunar", event.lunarDate));
      list.append(group);
      lastDate = key;
    }
    const card = $("#eventCard").content.firstElementChild.cloneNode(true);
    card.querySelector(".event-name").textContent = event.label;
    card.querySelector(".event-hour").textContent = parsed?.time || "";
    card.querySelector(".event-venue").textContent = event.venue || "";
    showAddress(card.querySelector(".event-address"), event.address);
    group.append(card);
  }
  $(".ceremonies").hidden = !list.childElementCount;
}

function renderCalendar(invitation) {
  const date = new Date(invitation.weddingDate + "T12:00:00");
  if (!Number.isFinite(date.getTime())) {
    $("#calendar").hidden = $("#calendarNav").hidden = true;
    return;
  }
  const year = date.getFullYear(), month = date.getMonth();
  const months = ["Một", "Hai", "Ba", "Tư", "Năm", "Sáu", "Bảy", "Tám", "Chín", "Mười", "Mười Một", "Mười Hai"];
  $("#calendarMonth").textContent = "Tháng " + months[month];
  $("#calendarYear").textContent = year;
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  for (let day = 1; day <= count; day++) {
    const cell = element("span", "", day);
    if (day === date.getDate()) {
      cell.className = "wedding-day";
      cell.setAttribute("aria-label", "Ngày cưới " + day + " tháng " + (month + 1));
      cell.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#heart"/></svg>');
    }
    if ((day + offset) % 7 === 0) cell.classList.add("sunday");
    if (day === 1) cell.style.gridColumn = String(offset + 1);
    $("#calendarDays").append(cell);
  }
  const target = Date.parse(invitation.weddingDate + "T00:00:00+07:00");
  const fields = document.querySelectorAll("#countdown b");
  function tick() {
    const seconds = Math.floor((target - Date.now()) / 1000);
    if (seconds <= 0) {
      $("#countdownBand").hidden = true;
      return;
    }
    const parts = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
    fields.forEach((field, index) => { field.textContent = pad(parts[index]); });
    setTimeout(tick, 1000);
  }
  $("#countdownBand").hidden = false;
  tick();
}

// Show examples only in the local editor's preview, never on the public page.
const samplePhotos = [
  {url: "assets/cover-flowers.jpg", alt: "Bó hoa cưới buộc ruy băng đỏ"},
  {url: "assets/rings.webp", alt: "Đôi nhẫn cưới trên lụa"},
  {url: "assets/tea.webp", alt: "Tách trà ngày cưới"},
  {url: "assets/hands.webp", alt: "Đôi tay đan nhau trong nắng"}
];

function renderGallery(gallery) {
  let photos = gallery.items?.filter(item => item?.url) || [];
  if (!photos.length && isLocal && gallery.showSamples) photos = samplePhotos;
  $("#galleryNav").hidden = $("#gallery").hidden = !photos.length;
  if (!photos.length) return;
  const viewer = $("#viewer"), image = $("#viewImage");
  let current = 0;
  function change(index) {
    current = (index + photos.length) % photos.length;
    image.src = siteUrl(photos[current].url);
    image.alt = photos[current].alt || "Ảnh cưới " + (current + 1);
    $("#position").textContent = current + 1 + " / " + photos.length;
  }
  $("#previous").hidden = $("#next").hidden = photos.length < 2;
  $("#previous").onclick = () => change(current - 1);
  $("#next").onclick = () => change(current + 1);
  viewer.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") change(current - 1);
    if (event.key === "ArrowRight") change(current + 1);
  });
  let swipe;
  image.addEventListener("touchstart", event => {
    swipe = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  image.addEventListener("touchend", event => {
    if (!swipe) return;
    const dx = event.changedTouches[0].clientX - swipe.clientX;
    const dy = event.changedTouches[0].clientY - swipe.clientY;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.3) change(current + (dx < 0 ? 1 : -1));
    swipe = null;
  });
  // Six frames make one spread. Rebalance the last spread for any number of photos.
  const layouts = [
    [], ["panorama"], ["pair", "pair"], ["portrait", "", ""],
    ["portrait", "", "", "panorama"], ["portrait", "", "", "pair", "pair"],
    ["portrait", "", "", "panorama", "pair", "pair"]
  ];
  photos.forEach((photo, i) => {
    const length = Math.min(6, photos.length - i + i % 6);
    const button = element("button", layouts[length][i % 6]);
    button.type = "button";
    button.setAttribute("aria-label", "Xem ảnh " + (i + 1) + " trên " + photos.length);
    const thumb = element("img");
    thumb.loading = "lazy";
    thumb.decoding = "async";
    thumb.alt = photo.alt || "Ảnh cưới " + (i + 1);
    thumb.src = siteUrl(photo.url);
    button.append(thumb);
    button.addEventListener("click", () => {
      change(i);
      viewer.showModal();
    });
    $("#galleryGrid").append(button);
  });
}

function renderGift({ gift, couple }) {
  const dialog = $("#giftDialog");
  let visible = 0;
  for (const card of dialog.querySelectorAll("[data-recipient]")) {
    const who = card.dataset.recipient;
    const url = gift?.[who + "QrUrl"]?.trim();
    card.hidden = !url;
    if (!url) continue;
    visible++;
    const image = card.querySelector("img");
    image.alt = "Mã QR mừng cưới của " + couple[who];
    image.addEventListener("error", () => {
      image.replaceWith(element("p", "qr-error", "Chưa tải được mã QR."));
    });
    image.src = siteUrl(url);
  }
  $("#gift").hidden = $("#giftNav").hidden = !visible;
  $("#giftButton").addEventListener("click", () => {
    dialog.showModal();
    dialog.scrollTop = 0;
    // Establish the starting style before transitioning the panel and its backdrop.
    dialog.getBoundingClientRect();
    dialog.classList.add("is-shown");
  });
}

function setUpDialogs() {
  document.querySelectorAll("dialog").forEach(dialog => {
    async function dismiss() {
      if (dialog.id === "giftDialog") {
        if (!dialog.classList.contains("is-shown")) return;
        dialog.classList.remove("is-shown");
        // Keep focus and the scroll lock inside the modal until the exit finishes.
        if (!reducedMotion.matches && dialog.getAnimations) {
          await Promise.allSettled(dialog.getAnimations().map(animation => animation.finished));
        }
      }
      dialog.close();
    }
    dialog.querySelector(".close").onclick = dismiss;
    dialog.addEventListener("cancel", event => {
      event.preventDefault();
      dismiss();
    });
    dialog.addEventListener("click", event => {
      if (event.target === dialog || event.target.classList.contains("slideshow")) dismiss();
    });
  });
}

function applyContent(content) {
  for (const node of document.querySelectorAll("[data-text]")) {
    const value = node.dataset.text.split(".").reduce((obj, key) => obj?.[key], content);
    if (value != null) node.textContent = value;
  }
  const names = content.couple.groom + " & " + content.couple.bride;
  document.title = names + " — Thiệp cưới";
  $('meta[name="description"]').content = names + " trân trọng kính mời Quý khách tới chung vui trong ngày cưới.";
  const contact = content.contact?.trim();
  if (contact && !contact.includes("[SỐ ĐIỆN THOẠI / ZALO]")) {
    $("#footerContact").hidden = false;
    $("#footerContact").textContent = contact;
  }
  $("#draftPreviewBanner").hidden = !(isLocal && new URLSearchParams(location.search).get("preview") === "local");
  renderEvents(content.invitation.events || []);
  renderCalendar(content.invitation);
  renderDirections(content.locations || {});
  renderGallery(content.gallery || {});
  renderGift(content);
  setUpDialogs();
  petalLayer();
  setUpCover(content);
}

(async () => {
  try {
    const response = await fetch(siteUrl("data/default-content.json?v=20261230"), { cache: "no-store" });
    if (!response.ok) throw new Error("Không tải được nội dung trong project.");
    applyContent(await response.json());
  } catch (error) {
    console.error("Không tải được nội dung thiệp", error);
    $("#loadError").hidden = false;
  }
})();
