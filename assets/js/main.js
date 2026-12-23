/**
 * عيادة الابتسامة — main.js
 *
 * DEMO MODE:
 *   IS_DEMO = true → form validates but does NOT open WhatsApp.
 *   Shows a clear message explaining it's a demo.
 *   To enable real booking: set IS_DEMO = false AND replace WHATSAPP_NUMBER.
 *
 * - Booking form: validates 4 fields (name, phone, service, date).
 * - Sidebar (offcanvas): closes on link click, resize, hash change.
 * - Active nav link: highlighted on scroll via IntersectionObserver.
 */
"use strict";

/* ⚠️ CONFIG — REPLACE BEFORE GOING LIVE ⚠️ */
const WHATSAPP_NUMBER = "200000000000"; // placeholder — will not send
const IS_DEMO = true;                    // set to false after replacing number

/* ============================================
   Booking form — validation
   ============================================ */

const MAX_NAME_LENGTH = 80;
const MIN_NAME_LENGTH = 2;

function isValidName(value) {
    const trimmed = value.trim();
    return trimmed.length >= MIN_NAME_LENGTH && trimmed.length <= MAX_NAME_LENGTH;
}

function isValidPhone(value) {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 10 && digits.length <= 15;
}

function isValidDate(value) {
    if (!value) return false;
    const selected = new Date(value + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return !Number.isNaN(selected.getTime()) && selected >= today;
}

function setFieldValidity(input, valid) {
    input.classList.toggle("is-invalid", !valid);
}

function clearFieldValidity(input) {
    input.classList.remove("is-invalid");
}

/* ============================================
   Booking form — submission
   ============================================ */

function buildWhatsAppMessage(data) {
    return (
        `مرحباً، أود حجز موعد في عيادة الابتسامة:\n` +
        `الاسم: ${data.name}\n` +
        `الهاتف: ${data.phone}\n` +
        `الخدمة: ${data.service}\n` +
        `التاريخ: ${data.date}`
    );
}

function openWhatsApp(data) {
    if (IS_DEMO) {
        return { ok: false, reason: "demo" };
    }
    const encoded = encodeURIComponent(buildWhatsAppMessage(data));
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
    const popup = window.open(url, "_blank", "noopener,noreferrer");
    if (!popup) {
        window.location.href = url;
    }
    return { ok: true };
}

function handleBookingSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const nameInput = form.querySelector("#name");
    const phoneInput = form.querySelector("#phone");
    const serviceInput = form.querySelector("#service");
    const dateInput = form.querySelector("#date");
    const statusEl = form.querySelector("#form-status");

    const nameOk = isValidName(nameInput.value);
    const phoneOk = isValidPhone(phoneInput.value);
    const serviceOk = serviceInput.value !== "";
    const dateOk = isValidDate(dateInput.value);

    setFieldValidity(nameInput, nameOk);
    setFieldValidity(phoneInput, phoneOk);
    setFieldValidity(serviceInput, serviceOk);
    setFieldValidity(dateInput, dateOk);

    if (!nameOk || !phoneOk || !serviceOk || !dateOk) {
        statusEl.textContent = "يرجى تصحيح الحقول المميزة.";
        statusEl.className = "form-status is-error";
        return;
    }

    const result = openWhatsApp({
        name: nameInput.value.trim(),
        phone: phoneInput.value.trim(),
        service: serviceInput.value,
        date: dateInput.value
    });

    if (!result.ok && result.reason === "demo") {
        statusEl.textContent =
            "هذا نموذج توضيحي — الفورم يعمل لكن لا يرسل فعلياً. " +
            "استبدل WHATSAPP_NUMBER في js/main.js وغيّر IS_DEMO إلى false لتفعيل الحجز.";
        statusEl.className = "form-status is-warning";
        return;
    }

    statusEl.textContent = "جاري فتح واتساب...";
    statusEl.className = "form-status is-success";

    form.reset();
    [nameInput, phoneInput, serviceInput, dateInput].forEach(clearFieldValidity);
}

/* ============================================
   Sidebar (offcanvas) — auto-close
   ============================================ */

function closeSidebar() {
    const sidebar = document.getElementById("mobileMenu");
    if (!sidebar || !window.bootstrap) return;
    if (!sidebar.classList.contains("show")) return;
    const instance = window.bootstrap.Offcanvas.getInstance(sidebar);
    if (instance) instance.hide();
}

function closeSidebarOnLinkClick() {
    const sidebar = document.getElementById("mobileMenu");
    if (!sidebar) return;
    const links = sidebar.querySelectorAll(".nav-link, .btn-book");
    links.forEach((link) => {
        link.addEventListener("click", closeSidebar);
    });
}

function closeSidebarOnResize() {
    window.addEventListener("resize", () => {
        if (window.innerWidth >= 992) closeSidebar();
    });
}

function closeSidebarOnHashChange() {
    window.addEventListener("hashchange", closeSidebar);
}

/* ============================================
   Active nav link highlighting
   ============================================ */

function initActiveLinkHighlight() {
    const sections = document.querySelectorAll("header[id], section[id]");
    const navLinks = document.querySelectorAll(".clinic-navbar .nav-link, .sidebar-nav .nav-link");

    if (!sections.length || !navLinks.length) return;
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const id = entry.target.id;
                navLinks.forEach((link) => {
                    const href = link.getAttribute("href");
                    const isActive = href === `#${id}`;
                    link.classList.toggle("active", isActive);
                    if (isActive) {
                        link.setAttribute("aria-current", "true");
                    } else {
                        link.removeAttribute("aria-current");
                    }
                });
            });
        },
        { rootMargin: "-80px 0px -60% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
}

/* ============================================
   Footer year
   ============================================ */

function setFooterYear() {
    const yearEl = document.getElementById("footerYear");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

/* ============================================
   Init
   ============================================ */

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("booking-form");
    if (form) form.addEventListener("submit", handleBookingSubmit);

    setFooterYear();
    closeSidebarOnLinkClick();
    closeSidebarOnResize();
    closeSidebarOnHashChange();
    initActiveLinkHighlight();

    document.querySelectorAll(".form-control, .form-select").forEach((input) => {
        input.addEventListener("input", () => clearFieldValidity(input));
    });
});