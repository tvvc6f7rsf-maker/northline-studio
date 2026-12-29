// Northline Studio — отправка заявок через Formspree
const contactForm = document.querySelector(".contact-form");

if (contactForm) {
    const formStatus = document.createElement("p");
    formStatus.className = "form-status";
    formStatus.setAttribute("role", "status");
    formStatus.setAttribute("aria-live", "polite");
    contactForm.appendChild(formStatus);

    contactForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = contactForm.querySelector("#name").value.trim();
        const phone = contactForm.querySelector("#phone").value.trim();
        const project = contactForm.querySelector("#project").value;
        const phoneDigits = phone.replace(/\D/g, "");

        if (!name || !phone || !project) {
            formStatus.textContent = "Заполните все обязательные поля.";
            formStatus.style.color = "#b34b3f";
            return;
        }

        if (phoneDigits.length < 10 || phoneDigits.length > 15) {
            formStatus.textContent = "Пожалуйста, проверьте правильность телефона.";
            formStatus.style.color = "#b34b3f";
            return;
        }

        const submitButton = contactForm.querySelector('button[type="submit"]');
        const originalButtonText = submitButton.innerHTML;
        submitButton.disabled = true;
        submitButton.textContent = "Отправляем...";
        formStatus.textContent = "";

        try {
            const response = await fetch(contactForm.action, {
                method: "POST",
                body: new FormData(contactForm),
                headers: { Accept: "application/json" }
            });

            if (response.ok) {
                formStatus.textContent = "Спасибо! Ваша заявка отправлена. Мы свяжемся с вами.";
                formStatus.style.color = "#657c59";
                contactForm.reset();
            } else {
                let details = "";
                try {
                    const result = await response.json();
                    details = (result.errors || []).map(error => error.message).join(" ");
                } catch (_) {}
                formStatus.textContent = details || "Не удалось отправить заявку. Попробуйте ещё раз.";
                formStatus.style.color = "#b34b3f";
            }
        } catch (error) {
            formStatus.textContent = "Ошибка соединения. Проверьте интернет и попробуйте снова.";
            formStatus.style.color = "#b34b3f";
        } finally {
            submitButton.disabled = false;
            submitButton.innerHTML = originalButtonText;
        }
    });
}


// Плавное появление элементов при прокрутке страницы
const revealElements = document.querySelectorAll(
    ".section-heading, .project-card, .about-image, .about-content, " +
    ".services-heading, .service-card, .advantages-intro, .advantage-item, " +
    ".reviews-heading, .review-card, .contacts-info, .contact-form"
);

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    // Учитываем системную настройку пользователя: без анимации.
} else if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: "0px 0px -35px 0px"
    });

    revealElements.forEach((element) => {
        element.classList.add("reveal-on-scroll");
        const siblings = Array.from(element.parentElement.children);
        const index = siblings.indexOf(element);
        element.style.setProperty("--reveal-delay", `${Math.min(index, 3) * 100}ms`);
        revealObserver.observe(element);
    });
} else {
    // Для старых браузеров просто показываем содержимое без анимации.
    revealElements.forEach((element) => element.classList.add("is-visible"));
}
