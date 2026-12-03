
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

function closeMenu() {
    mainNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menu");
}

menuToggle.addEventListener("click", () => {

    const isOpen = mainNav.classList.toggle("is-open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));

    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Fechar menu" : "Abrir menu"
    );

});

mainNav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeMenu();
        menuToggle.focus();
    }
});


// =========================
// HORÁRIOS INTERATIVOS
// =========================

const scheduleData = {
    seg: [{ time: "06:00 – 23:00", name: "Funcionamento" }],
    ter: [{ time: "06:00 – 23:00", name: "Funcionamento" }],
    qua: [{ time: "06:00 – 23:00", name: "Funcionamento" }],
    qui: [{ time: "06:00 – 23:00", name: "Funcionamento" }],
    sex: [{ time: "06:00 – 22:00", name: "Funcionamento" }],
    sab: [{ time: "09:00 – 14:00", name: "Funcionamento" }],
    dom: [{ time: "09:00 – 13:00", name: "Funcionamento" }]
};

const dayButtons = document.querySelectorAll(".day-btn");
const scheduleList = document.querySelector("#schedule-list");

function renderSchedule(day) {

    const activities = scheduleData[day];

    scheduleList.replaceChildren();

    if (!activities || activities.length === 0) {

        const message = document.createElement("p");

        message.className = "schedule-empty";

        message.textContent =
            "Grade em atualização. Consulte os horários oficiais no link abaixo.";

        scheduleList.appendChild(message);

        return;
    }

    activities.forEach((activity, index) => {

        const item = document.createElement("div");
        item.className = "schedule-item";
        item.style.animationDelay = `${index * 50}ms`;

        const time = document.createElement("span");
        time.className = "schedule-time";
        time.textContent = activity.time;

        const name = document.createElement("span");
        name.className = "schedule-activity";
        name.textContent = activity.name;

        item.append(time, name);
        scheduleList.appendChild(item);

    });
}

dayButtons.forEach(button => {

    button.addEventListener("click", () => {

        dayButtons.forEach(btn => {
            btn.classList.remove("active");
            btn.setAttribute("aria-pressed", "false");
        });

        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");

        renderSchedule(button.dataset.day);

    });

});

const weekDays = {
    Sun: "dom",
    Mon: "seg",
    Tue: "ter",
    Wed: "qua",
    Thu: "qui",
    Fri: "sex",
    Sat: "sab"
};

const currentDay = weekDays[
    new Intl.DateTimeFormat("en-US", {
        weekday: "short",
        timeZone: "America/Sao_Paulo"
    }).format(new Date())
];

dayButtons.forEach(button => {

    const isToday = button.dataset.day === currentDay;

    button.classList.toggle("active", isToday);
    button.setAttribute("aria-pressed", String(isToday));

});

renderSchedule(currentDay);


// =========================
// STATUS DE FUNCIONAMENTO
// =========================

function updateGymStatus() {

    const now = new Date();

    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Sao_Paulo",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
    }).formatToParts(now);

    const values = Object.fromEntries(
        parts.map(part => [part.type, part.value])
    );

    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const keys = ["dom", "seg", "ter", "qua", "qui", "sex", "sab"];

    const today = days.indexOf(values.weekday);

    const todayHours = scheduleData[keys[today]][0]
        .time.match(/\d{2}:\d{2}/g);

    const tomorrowHours = scheduleData[keys[(today + 1) % 7]][0]
        .time.match(/\d{2}:\d{2}/g);

    const [opening, closing] = todayHours;

    function toMinutes(time) {

        const [hours, minutes] = time.split(":").map(Number);

        return hours * 60 + minutes;

    }

    const currentMinutes =
        Number(values.hour) * 60 + Number(values.minute);

    const isOpen =
        currentMinutes >= toMinutes(opening) &&
        currentMinutes < toMinutes(closing);

    let message;

    if (isOpen) {

        message = `Aberto agora · Fecha às ${closing}`;

    } else if (currentMinutes < toMinutes(opening)) {

        message = `Fechado agora · Abre hoje às ${opening}`;

    } else {

        message = `Fechado agora · Abre amanhã às ${tomorrowHours[0]}`;

    }

    document.querySelectorAll("[data-gym-status]").forEach(element => {

        element.dataset.open = String(isOpen);

        element.querySelector(".status-text").textContent = message;

    });

}

updateGymStatus();

setInterval(updateGymStatus, 30000);


// =========================
// GALERIA E LIGHTBOX
// =========================

const galleryItems = document.querySelectorAll(".gallery-item");

const lightbox = document.querySelector("#gallery-lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
const lightboxCaption = document.querySelector("#lightbox-caption");
const lightboxCounter = document.querySelector("#lightbox-counter");

const lightboxClose = document.querySelector(".lightbox-close");
const lightboxPrev = document.querySelector(".lightbox-prev");
const lightboxNext = document.querySelector(".lightbox-next");

let currentGalleryIndex = 0;
let lastGalleryItem = null;


// ATUALIZAR IMAGEM

function updateGalleryImage() {

    const item = galleryItems[currentGalleryIndex];
    const image = item.querySelector("img");
    const caption = item.querySelector("strong");

    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt;

    lightboxCaption.textContent = caption.textContent;

    lightboxCounter.textContent =
        `${currentGalleryIndex + 1} / ${galleryItems.length}`;

}


// ABRIR GALERIA

function openGallery(index) {

    currentGalleryIndex = index;

    lastGalleryItem = galleryItems[index];

    updateGalleryImage();

    lightbox.showModal();

    document.body.classList.add("lightbox-open");

    lightboxClose.focus();

}


// FECHAR GALERIA

function closeGallery() {

    lightbox.close();

}


// NAVEGAR ENTRE IMAGENS

function changeGalleryImage(direction) {

    currentGalleryIndex =
        (currentGalleryIndex + direction + galleryItems.length)
        % galleryItems.length;

    updateGalleryImage();

}


// EVENTOS DE CLIQUE

galleryItems.forEach((item, index) => {

    item.addEventListener("click", () => {

        openGallery(index);

    });

});

lightboxClose.addEventListener("click", closeGallery);

lightboxPrev.addEventListener("click", () => {

    changeGalleryImage(-1);

});

lightboxNext.addEventListener("click", () => {

    changeGalleryImage(1);

});


// CLICAR FORA DA IMAGEM

lightbox.addEventListener("click", event => {

    if (event.target === lightbox) {

        closeGallery();

    }

});


// NAVEGAÇÃO PELO TECLADO

lightbox.addEventListener("keydown", event => {

    if (event.key === "ArrowLeft") {

        event.preventDefault();

        changeGalleryImage(-1);

    }

    if (event.key === "ArrowRight") {

        event.preventDefault();

        changeGalleryImage(1);

    }

});


// RESTAURAR A PÁGINA AO FECHAR

lightbox.addEventListener("close", () => {

    document.body.classList.remove("lightbox-open");

    if (lastGalleryItem) {

        lastGalleryItem.focus();

    }

});


// =========================
// WHATSAPP FLUTUANTE
// =========================

const floatingWhatsapp = document.querySelector(".whatsapp-float");
const heroSection = document.querySelector(".hero");

if (floatingWhatsapp && heroSection) {

    const whatsappObserver = new IntersectionObserver(
        entries => {

            entries.forEach(entry => {

                floatingWhatsapp.classList.toggle(
                    "is-visible",
                    !entry.isIntersecting
                );

            });

        },
        {
            threshold: 0
        }
    );

    whatsappObserver.observe(heroSection);

}


// =========================
// ANIMAÇÕES DURANTE O SCROLL
// =========================

const revealElements = document.querySelectorAll(`
    .section-heading,
    .modality-card,
    .schedule-panel,
    .gallery-item,
    .visit-card,
    .final-cta-content
`);

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

if (
    "IntersectionObserver" in window &&
    !reducedMotion.matches
) {

    const revealObserver = new IntersectionObserver(
        entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add(
                        "scroll-reveal"
                    );

                    revealObserver.unobserve(entry.target);

                }

            });

        },
        {
            threshold: 0.12
        }
    );

    revealElements.forEach(element => {

        revealObserver.observe(element);

    });

}

