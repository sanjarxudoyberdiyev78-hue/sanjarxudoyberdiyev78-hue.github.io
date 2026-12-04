// ===== 1. Pastki qismdagi yilni avtomatik yangilash =====
// Shunda har yili "© 2026" ni qo'lda o'zgartirish shart emas.
document.getElementById("yil").textContent = new Date().getFullYear();


// ===== 2. Kunduzgi / tungi rejim =====
const tugma = document.getElementById("mavzu-tugma");

// Rejimni yoqadi va tugma belgisini o'zgartiradi
function rejimniQoy(rejim) {
  if (rejim === "tungi") {
    document.documentElement.setAttribute("data-mavzu", "tungi");
    tugma.textContent = "☀️";   // tungi rejimda "quyosh" — kunduzga qaytish uchun
  } else {
    document.documentElement.removeAttribute("data-mavzu");
    tugma.textContent = "🌙";   // kunduzgi rejimda "oy" — tunga o'tish uchun
  }
}

// Sahifa ochilganda: avval tanlangan rejimni eslab qolamiz.
// Hali tanlanmagan bo'lsa, kompyuter/telefon sozlamasiga qaraymiz.
const saqlangan = localStorage.getItem("rejim");
const tizimTungi = window.matchMedia("(prefers-color-scheme: dark)").matches;
rejimniQoy(saqlangan || (tizimTungi ? "tungi" : "kunduzgi"));

// Tugma bosilganda rejimni almashtiramiz va eslab qolamiz
tugma.addEventListener("click", function () {
  const hozirTungi = document.documentElement.getAttribute("data-mavzu") === "tungi";
  const yangi = hozirTungi ? "kunduzgi" : "tungi";
  rejimniQoy(yangi);
  localStorage.setItem("rejim", yangi);
});


// ===== 3. Menyuda hozirgi bo'limni belgilash =====
// Sahifa aylantirilganda ekrandagi bo'limning havolasi jigarrang bo'ladi.
const menyuHavolalar = document.querySelectorAll("nav a");

function faolQil(id) {
  menyuHavolalar.forEach(function (havola) {
    const faol = havola.getAttribute("href") === "#" + id;
    havola.classList.toggle("faol", faol);
    // Telefonda menyu qatori o'zi surilib, belgilangan havolani ko'rsatadi
    const nav = havola.parentElement;
    if (faol && nav.scrollWidth > nav.clientWidth) {
      nav.scrollTo({ left: havola.offsetLeft - nav.offsetLeft - 24, behavior: "smooth" });
    }
  });
}

const kuzatuvchi = new IntersectionObserver(function (yozuvlar) {
  yozuvlar.forEach(function (yozuv) {
    if (yozuv.isIntersecting) faolQil(yozuv.target.id);
  });
}, { rootMargin: "-45% 0px -50% 0px" });   // ekranning o'rta qismiga kelgan bo'lim

document.querySelectorAll("section[id]").forEach(function (bolim) {
  kuzatuvchi.observe(bolim);
});

// Eng tepada (hero) — "Bosh sahifa" belgilanadi
window.addEventListener("scroll", function () {
  if (window.scrollY < 200) {
    menyuHavolalar.forEach(function (h) {
      h.classList.toggle("faol", h.getAttribute("href") === "#");
    });
  }
});


// ===== 4. Bo'limlar pastdan yumshoq chiqishi =====
// CSS ga "JS ishlayapti" deb belgi beramiz: JS bo'lmasa, hamma narsa oddiy ko'rinadi.
document.documentElement.classList.add("js");

const chiqadiganlar = document.querySelectorAll(
  ".bolim h2, .karta, .sj, #aloqa .tugmalar, #aloqa .savol"
);

chiqadiganlar.forEach(function (el) {
  el.classList.add("paydo");
  // Bir qatordagi kartalar birin-ketin chiqadi (har biri 0,1 soniya keyin)
  if (el.classList.contains("karta") || el.classList.contains("sj")) {
    const tartib = Array.prototype.indexOf.call(el.parentElement.children, el);
    el.style.transitionDelay = (tartib % 4) * 0.1 + "s";
  }
});

const chiqaruvchi = new IntersectionObserver(function (yozuvlar) {
  yozuvlar.forEach(function (yozuv) {
    if (!yozuv.isIntersecting) return;
    const el = yozuv.target;
    el.classList.add("korindi");
    chiqaruvchi.unobserve(el);   // faqat bir marta chiqadi
    // Chiqib bo'lgach, vaqtinchalik sozlamalarni olib tashlaymiz,
    // shunda kartaning o'z "ko'tarilish" harakati kechikmasdan ishlaydi
    el.addEventListener("transitionend", function () {
      el.classList.remove("paydo", "korindi");
      el.style.transitionDelay = "";
    }, { once: true });
  });
}, { rootMargin: "0px 0px -10% 0px" });

chiqadiganlar.forEach(function (el) { chiqaruvchi.observe(el); });
