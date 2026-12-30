/* Pô Creativity: Scripts principais (v2) */
document.addEventListener("DOMContentLoaded", () => {
  // 1. Navbar mobile: fecha menu ao clicar em link
  const navbarCollapseEl = document.querySelector(".navbar-collapse");
  if (navbarCollapseEl) {
    document.querySelectorAll(".navbar-nav .nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        if (navbarCollapseEl.classList.contains("show") && typeof bootstrap !== "undefined") {
          bootstrap.Collapse.getOrCreateInstance(navbarCollapseEl).hide();
        }
      });
    });
  }

  // 2. Acordeon Hero + Modal YouTube adaptativo (16:9 / 9:16)
  const cards = Array.from(document.querySelectorAll(".card-item"));
  const videoModalEl = document.getElementById("videoModal");
  const videoIframe = document.getElementById("videoIframe");
  const videoDialog = videoModalEl ? videoModalEl.querySelector(".modal-dialog") : null;
  const videoRatio = videoModalEl ? videoModalEl.querySelector(".ratio") : null;

  if (videoModalEl && videoIframe) {
    videoModalEl.addEventListener("hide.bs.modal", () => {
      if (document.activeElement instanceof HTMLElement && videoModalEl.contains(document.activeElement)) {
        document.activeElement.blur();
      }
    });
    videoModalEl.addEventListener("hidden.bs.modal", () => {
      videoIframe.src = "about:blank";
    });
  }

  const openVideoModal = (videoId, format, title) => {
    if (!videoModalEl || !videoIframe || !videoId || typeof bootstrap === "undefined") return;
    const isPortrait = format === "portrait";

    if (videoDialog) {
      videoDialog.classList.toggle("is-portrait", isPortrait);
    }
    if (videoRatio) {
      videoRatio.classList.toggle("ratio-9x16", isPortrait);
      videoRatio.classList.toggle("ratio-16x9", !isPortrait);
    }

    const embedUrl = new URL(`https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`);
    embedUrl.searchParams.set("autoplay", "1");
    embedUrl.searchParams.set("rel", "0");

    videoIframe.title = title || "Vídeo do portfólio da Pô Creativity";
    videoIframe.src = embedUrl.toString();

    bootstrap.Modal.getOrCreateInstance(videoModalEl).show();
  };

  const activateCard = (target) => {
    cards.forEach((c) => {
      const isCurrent = c === target;
      c.classList.toggle("active", isCurrent);
      c.setAttribute("aria-expanded", String(isCurrent));
    });
  };

  const isTouchOnly = () => window.matchMedia("(hover: none)").matches;

  cards.forEach((card) => {
    card.addEventListener("mouseenter", () => {
      if (!isTouchOnly()) activateCard(card);
    });
    card.addEventListener("focus", () => {
      if (!isTouchOnly()) activateCard(card);
    });

    card.addEventListener("click", () => {
      if (isTouchOnly() && !card.classList.contains("active")) {
        activateCard(card);
        return;
      }
      openVideoModal(card.dataset.videoId, card.dataset.videoFormat, card.dataset.videoTitle);
    });

    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openVideoModal(card.dataset.videoId, card.dataset.videoFormat, card.dataset.videoTitle);
      }
    });
  });

  // 3. Swiper Equipe (2 cards centralizados, zero loop warning)
  const teamSwiperEl = document.querySelector(".swiper-team");
  if (teamSwiperEl && typeof Swiper !== "undefined") {
    const slideCount = teamSwiperEl.querySelectorAll(".swiper-slide").length;
    const canLoopDesktop = slideCount >= 4;

    new Swiper(teamSwiperEl, {
      slidesPerView: 1,
      spaceBetween: 20,
      loop: canLoopDesktop,
      rewind: !canLoopDesktop,
      watchOverflow: true,
      centerInsufficientSlides: true,
      grabCursor: true,
      a11y: {
        prevSlideMessage: "Membro anterior da equipe",
        nextSlideMessage: "Próximo membro da equipe",
        paginationBulletMessage: "Ir para o slide {{index}}",
      },
      navigation: {
        nextEl: ".swiper-team .swiper-button-next",
        prevEl: ".swiper-team .swiper-button-prev",
      },
      pagination: {
        el: ".swiper-team .swiper-pagination",
        clickable: true,
      },
      breakpoints: {
        576: {
          slidesPerView: Math.min(2, slideCount),
          spaceBetween: 24,
        },
        992: {
          slidesPerView: Math.min(2, slideCount),
          spaceBetween: 30,
        },
      },
    });
  }

  // 4. Facade click-to-play do YouTube (Seção Frase: It2ujx0f4sc)
  document.querySelectorAll(".yt-facade").forEach((facade) => {
    const btn = facade.querySelector(".yt-facade-btn");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const id = facade.dataset.videoId;
      if (!id) return;
      const title = facade.dataset.videoTitle || "Vídeo Pô Creativity";
      const embedUrl = new URL(`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`);
      embedUrl.searchParams.set("autoplay", "1");
      embedUrl.searchParams.set("rel", "0");

      const iframe = document.createElement("iframe");
      iframe.src = embedUrl.toString();
      iframe.title = title;
      iframe.className = "w-100 h-100 border-0";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen";
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      facade.replaceChildren(iframe);
    });
  });

  // Helper de feedback inline acessível (substitui alert())
  const showFormFeedback = (form, type, message) => {
    const box = form.querySelector(".form-feedback");
    if (!box) return;
    box.className = `form-feedback alert mt-3 mb-0 alert-${type}`;
    box.textContent = message;
    box.hidden = false;
  };

  // Conversão Google Ads: dispara SOMENTE após HTTP 2xx em #Formulario
  const trackLeadConversion = () => {
    if (typeof window.gtag === "function") {
      window.gtag("event", "conversion", {
        send_to: "AW-11551603027/oepzCPew54IaENPynYQr",
        value: 1.0,
        currency: "BRL",
      });
    }
  };

  // 5. Formulário de Contato (#Formulario -> webhook n8n)
  const contactForm = document.getElementById("Formulario");
  if (contactForm) {
    let isSubmitting = false;
    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (isSubmitting) return;
      isSubmitting = true;

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalHtml = submitBtn ? submitBtn.innerHTML : "";
      if (submitBtn) {
        submitBtn.innerHTML = "Enviando...";
        submitBtn.disabled = true;
      }

      try {
        const payload = Object.fromEntries(new FormData(contactForm).entries());
        const response = await fetch("https://n8n.accew.com.br/webhook/formulario-po", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        trackLeadConversion();
        showFormFeedback(
          contactForm,
          "success",
          "Recebemos sua mensagem! Nossa equipe retornará em breve."
        );
        contactForm.reset();
      } catch (err) {
        console.error("Erro Contato:", err);
        showFormFeedback(
          contactForm,
          "danger",
          "Não foi possível enviar sua mensagem. Tente novamente ou chame no WhatsApp (79) 99954-4810."
        );
      } finally {
        if (submitBtn) {
          submitBtn.innerHTML = originalHtml;
          submitBtn.disabled = false;
        }
        isSubmitting = false;
      }
    });
  }

  // 6. Formulário de Recrutamento (#formRecrutamento -> webhook n8n)
  const recruitForm = document.getElementById("formRecrutamento");
  if (recruitForm) {
    const MAX_PDF_BYTES = 25 * 1024 * 1024;
    let isSubmitting = false;

    recruitForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (isSubmitting) return;

      const fileInput = recruitForm.querySelector('input[name="curriculo"]');
      const file = fileInput && fileInput.files ? fileInput.files[0] : null;
      if (file) {
        const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
        if (!isPdf) {
          showFormFeedback(
            recruitForm,
            "danger",
            "Envie o currículo apenas em formato PDF."
          );
          return;
        }
        if (file.size > MAX_PDF_BYTES) {
          showFormFeedback(
            recruitForm,
            "danger",
            "O arquivo PDF excede o limite máximo de 25 MB."
          );
          return;
        }
      }

      const portfolioInput = recruitForm.querySelector('input[name="portfolio"]');
      let normalizedPortfolio = null;
      if (portfolioInput) {
        const rawPortfolio = portfolioInput.value.trim();
        if (rawPortfolio !== "") {
          const lower = rawPortfolio.toLowerCase();
          let candidate = rawPortfolio;
          if (
            !lower.startsWith("http://") &&
            !lower.startsWith("https://") &&
            !rawPortfolio.includes("://") &&
            !lower.startsWith("javascript:") &&
            !lower.startsWith("data:")
          ) {
            candidate = `https://${rawPortfolio}`;
          }
          try {
            const parsed = new URL(candidate);
            if (
              (parsed.protocol !== "http:" && parsed.protocol !== "https:") ||
              !parsed.hostname.includes(".")
            ) {
              throw new Error("Invalid portfolio URL");
            }
            normalizedPortfolio = parsed.href;
          } catch {
            showFormFeedback(
              recruitForm,
              "danger",
              "Informe um link de portfólio válido (ex.: https://behance.net/seu-perfil)."
            );
            return;
          }
        }
      }

      isSubmitting = true;
      const submitBtn = recruitForm.querySelector('button[type="submit"]');
      const originalHtml = submitBtn ? submitBtn.innerHTML : "";
      if (submitBtn) {
        submitBtn.innerHTML = "ENVIANDO...";
        submitBtn.disabled = true;
      }

      try {
        const formData = new FormData(recruitForm);
        if (normalizedPortfolio !== null) {
          formData.set("portfolio", normalizedPortfolio);
        }
        const response = await fetch("https://n8n.accew.com.br/webhook/formrecrutamento", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        showFormFeedback(
          recruitForm,
          "success",
          "Candidatura enviada com sucesso! Obrigado pelo interesse em fazer parte da Pô Creativity."
        );
        recruitForm.reset();
      } catch (err) {
        console.error("Erro Recrutamento:", err);
        showFormFeedback(
          recruitForm,
          "danger",
          "Não foi possível enviar sua candidatura. Verifique se o arquivo está em PDF (até 25 MB) e tente novamente."
        );
      } finally {
        if (submitBtn) {
          submitBtn.innerHTML = originalHtml;
          submitBtn.disabled = false;
        }
        isSubmitting = false;
      }
    });
  }
});
