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

function reflectPlayback() {
  const playing = !player.paused;
  soundButton.setAttribute("aria-pressed", String(playing));
  soundButton.setAttribute("aria-label", playing ? "Tắt nhạc" : "Bật nhạc");
  soundButton.title = soundButton.getAttribute("aria-label");
}
function playMusic() {
  player.volume = .46;
  player.play().catch((error) => {
    if (error.name === "AbortError") return;
    reflectPlayback();
    showToast(error.name === "NotAllowedError" ? "Chạm nút nhạc để phát." : "Không phát được nhạc nền. Bạn vẫn có thể xem thiệp.");
  });
}
player.addEventListener("playing", reflectPlayback);
player.addEventListener("pause", reflectPlayback);
player.addEventListener("error", reflectPlayback);
soundButton.addEventListener("click", () => player.paused ? playMusic() : player.pause());
musicChoice.addEventListener("click", () => {
  musicChoice.setAttribute("aria-pressed", String(musicChoice.getAttribute("aria-pressed") !== "true"));
});
let resumeWhenVisible = false;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    resumeWhenVisible = !player.paused;
    player.pause();
  } else if (resumeWhenVisible) {
    resumeWhenVisible = false;
    playMusic();
  }
});

function showInvitation(target) {
  welcome.hidden = true;
  document.body.classList.remove("sealed");
  main.inert = false;
  soundButton.hidden = !player.hasAttribute("src");
  if (!target && !reducedMotion.matches) main.classList.add("arriving");
  if (target) {
    target.scrollIntoView({ behavior: "instant" });
  } else {
    window.scrollTo({ top: 0, behavior: "instant" });
    $("#home").focus({ preventScroll: true });
  }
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
    if (!musicChoice.hidden && musicChoice.getAttribute("aria-pressed") === "true") playMusic();
    welcome.classList.add("opening");
    if (reducedMotion.matches) showInvitation();
    else setTimeout(() => showInvitation(), 830);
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
  for (const place of [locations.bride, locations.groom]) {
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

function renderEvents(events, locations) {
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
    const place = [locations.bride, locations.groom].find(location => location && location.address === event.address);
    const link = card.querySelector("a");
    const url = mapUrl(place || event);
    if (url) {
      link.href = url;
      link.hidden = false;
      link.setAttribute("aria-label", "Chỉ đường đến " + event.label);
    }
    group.append(card);
  }
  $(".ceremonies").hidden = !list.childElementCount;
}

function calendarDownload(date, names, events) {
  const day = date.replaceAll("-", "");
  const next = new Date(date + "T00:00:00Z");
  next.setUTCDate(next.getUTCDate() + 1);
  const escapeText = (value) => value.replace(/[\\,;]/g, "\\$&").replace(/\r?\n/g, "\\n");
  const notes = [];
  for (const event of events) {
    const info = parseEvent(event?.date);
    if (event?.label && info && info.year + info.month + info.day === day) {
      notes.push([info.time, event.label, event.venue, event.address].filter(Boolean).join(" · "));
    }
  }
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Son Trang//Wedding//VI", "BEGIN:VEVENT",
    "UID:" + day + "-wedding@" + location.hostname,
    "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""),
    "DTSTART;VALUE=DATE:" + day,
    "DTEND;VALUE=DATE:" + next.toISOString().slice(0, 10).replaceAll("-", ""),
    "SUMMARY:" + escapeText("Lễ cưới " + names),
    "DESCRIPTION:" + escapeText(notes.join("\n")), "END:VEVENT", "END:VCALENDAR", ""
  ];
  // Fold by UTF-8 octets, keeping Vietnamese letters intact for calendar apps.
  const encoder = new TextEncoder();
  const folded = lines.map(line => {
    let size = 0, result = "";
    for (const char of line) {
      const bytes = encoder.encode(char).length;
      if (size + bytes > 75) {
        result += "\r\n ";
        size = 1;
      }
      size += bytes;
      result += char;
    }
    return result;
  });
  const link = $("#saveDate");
  link.href = URL.createObjectURL(new Blob([folded.join("\r\n")], { type: "text/calendar;charset=utf-8" }));
  link.hidden = false;
}

function renderCalendar(invitation, names) {
  const date = new Date(invitation.weddingDate + "T12:00:00");
  if (!Number.isFinite(date.getTime())) {
    $("#calendar").hidden = true;
    return;
  }
  const year = date.getFullYear(), month = date.getMonth();
  $("#calendarMonth").textContent = "Tháng " + pad(month + 1) + " / " + year;
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const offering = invitation.events?.find(event => /nạp\s+tài/iu.test(event?.label));
  const offeringDate = parseEvent(offering?.date)?.value;
  const showOffering = offeringDate?.getFullYear() === year && offeringDate.getMonth() === month
    && offeringDate.getDate() !== date.getDate();
  if (showOffering) {
    $("#dateKey").hidden = false;
    $("#secondaryDate").textContent = pad(offeringDate.getDate()) + " · Nạp tài";
    $("#primaryDate").textContent = pad(date.getDate()) + " · Ngày cưới";
  }
  for (let day = 1; day <= count; day++) {
    const cell = element("span", "", day);
    const wedding = day === date.getDate();
    if (wedding || (showOffering && day === offeringDate.getDate())) {
      cell.className = wedding ? "wedding-day" : "offering-day";
      cell.setAttribute("aria-label", (wedding ? "Ngày cưới " : "Lễ Nạp tài ") + day + " tháng " + (month + 1));
      cell.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#heart"/></svg>');
    }
    if (day === 1) cell.style.gridColumn = String(offset + 1);
    $("#calendarDays").append(cell);
  }
  calendarDownload(invitation.weddingDate, names, invitation.events || []);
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

const wishDate = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit",
  timeZone: "Asia/Ho_Chi_Minh", hourCycle: "h23"
});

function renderGuestbook(items, limit) {
  const list = $("#guestbookList");
  const visible = items.slice(0, limit);
  const rows = visible.map((item) => {
    const article = element("article", "wish-card");
    const name = item.name || "Một người bạn";
    const avatar = element("span", "wish-avatar", Array.from(name.split(/\s+/).at(-1))[0]?.toLocaleUpperCase("vi-VN"));
    avatar.setAttribute("aria-hidden", "true");
    const body = element("div");
    const bubble = element("div", "wish-bubble");
    bubble.append(element("strong", "", name), element("p", "", item.message));
    const date = new Date(item.createdAt);
    const time = element("time");
    if (Number.isFinite(date.getTime())) {
      time.dateTime = date.toISOString();
      time.textContent = wishDate.format(date) + (item.version > 1 ? " · Đã chỉnh sửa" : "");
    }
    body.append(bubble, time);
    article.append(avatar, body);
    return article;
  });
  list.replaceChildren(...rows);
  if (!rows.length) list.append(element("p", "wish-empty", "Hãy là người đầu tiên gửi lời chúc nhé!"));
  $("#moreWishes").hidden = items.length <= visible.length;
}

function connectGuestbook(content) {
  const form = $("#wishForm");
  const button = $("#wishButton");
  const status = $("#wishStatus");
  const api = isLocal ? "/api/wishes" : externalLink(content.rsvp?.apiUrl);
  let entries = [], limit = 6, sending = false, requestId = 0, inView = false;
  let previous = "";
  const display = (items) => {
    const value = JSON.stringify(items);
    if (value === previous) return;
    previous = value;
    entries = [...items].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    renderGuestbook(entries, limit);
  };
  if (!api) {
    form.hidden = true;
    $("#wishes .prose").textContent = "Sổ lời chúc tạm đóng. Hẹn bạn quay lại viết đôi lời cho chúng mình nhé!";
    $("#wishes .script").textContent = "Hẹn bạn nhé";
    if (content.comments?.length) display(content.comments);
    else $("#guestbookTitle").hidden = true;
    return;
  }

  form.hidden = false;
  const connectionError = "Chưa tải được sổ lời chúc. Thiệp sẽ tự kết nối lại.";
  async function refresh() {
    if (sending || document.hidden) return;
    const id = ++requestId;
    try {
      const response = await fetch(api, { cache: "no-store", signal: AbortSignal.timeout(10000) });
      const result = await response.json();
      if (!response.ok || !Array.isArray(result.items)) throw new Error();
      if (id !== requestId) return;
      display(result.items);
      if (status.textContent === connectionError) status.textContent = "";
    } catch {
      if (id === requestId && !status.textContent) status.textContent = connectionError;
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) refresh();
  }, { rootMargin: "250px" });
  observer.observe($("#wishes"));
  setInterval(() => { if (inView) refresh(); }, 5000);
  document.addEventListener("visibilitychange", () => { if (inView) refresh(); });
  $("#moreWishes").onclick = () => {
    limit += 6;
    renderGuestbook(entries, limit);
  };
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (sending) return;
    const name = $("#wishName").value.trim();
    const message = $("#wishMessage").value.trim();
    if (!name || !message) {
      status.textContent = "Bạn điền cả tên và lời chúc nhé.";
      (name ? $("#wishMessage") : $("#wishName")).focus();
      return;
    }
    sending = button.disabled = true;
    ++requestId;
    status.textContent = "Đang gửi lời chúc…";
    try {
      const response = await fetch(api, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, message }), signal: AbortSignal.timeout(15000)
      });
      const result = await response.json();
      if (!response.ok || !result.item?.id) {
        status.textContent = result.error || "Chưa lưu được lời chúc. Bạn thử lại nhé.";
        return;
      }
      display([result.item, ...entries]);
      if ($("#wishMessage").value.trim() === message) $("#wishMessage").value = "";
      status.textContent = "Cảm ơn bạn đã gửi lời chúc!";
      $("#guestbookTitle").scrollIntoView({ block: "center", behavior: reducedMotion.matches ? "instant" : "smooth" });
    } catch {
      status.textContent = "Chưa xác nhận được lời chúc. Hãy kiểm tra sổ trước khi gửi lại.";
    } finally {
      sending = button.disabled = false;
      refresh();
    }
  });
}

function renderWishes(content) {
  connectGuestbook(content);

  if (content.gift?.qrUrl) {
    $("#gift").hidden = false;
    $("#giftButton").onclick = () => {
      $("#giftQr").src = siteUrl(content.gift.qrUrl);
      $("#giftDialog").showModal();
    };
  }
  document.querySelectorAll("dialog").forEach(dialog => {
    dialog.querySelector(".close").onclick = () => dialog.close();
    dialog.addEventListener("click", event => {
      if (event.target === dialog || event.target.classList.contains("slideshow")) dialog.close();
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
  $('meta[name="description"]').content = names + " trân trọng kính mời bạn tới chung vui trong ngày cưới.";
  const contact = content.contact?.trim();
  if (contact && !contact.includes("[SỐ ĐIỆN THOẠI / ZALO]")) {
    $("#footerContact").hidden = false;
    $("#footerContact").textContent = contact;
  }
  $("#draftPreviewBanner").hidden = !(isLocal && new URLSearchParams(location.search).get("preview") === "local");
  renderEvents(content.invitation.events || [], content.locations || {});
  renderCalendar(content.invitation, names);
  renderDirections(content.locations || {});
  renderGallery(content.gallery || {});
  renderWishes(content);
  petalLayer();
  setUpCover(content);
}

(async () => {
  try {
    const response = await fetch(siteUrl("data/default-content.json?v=20261224"), { cache: "no-store" });
    if (!response.ok) throw new Error("Không tải được nội dung trong project.");
    applyContent(await response.json());
  } catch (error) {
    console.error("Không tải được nội dung thiệp", error);
    $("#loadError").hidden = false;
  }
})();
