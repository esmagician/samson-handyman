(function () {
  var GOOGLE_ADS_ID = "AW-17897197249";
  var FORM_CONVERSION_LABEL = "AW-17897197249/GH7eCKa30sccEMGdhtZC";
  var CONTACT_CONVERSION_LABEL = "AW-17897197249/W58oCKm30sccEMGdhtZC";
  var MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
  var ALLOWED_ATTACHMENT_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
  var ALLOWED_ATTACHMENT_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"];
  var header = document.querySelector("[data-header]");
  var primaryNav = header && header.querySelector(".site-nav");

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () {
    window.dataLayer.push(arguments);
  };
  if (!window.SamsonGoogleTagInitialised) {
    window.gtag("js", new Date());
    window.SamsonGoogleTagInitialised = true;
  }
  window.gtag("config", GOOGLE_ADS_ID);

  function updateHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
    var mobileActions = document.querySelector(".mobile-actions");
    if (mobileActions) {
      mobileActions.classList.add("is-visible");
    }
  }

  function setupNavigation() {
    if (!header || !primaryNav) return;

    var isAgencyPage = document.body.classList.contains("agency-page");
    var contactHref = document.getElementById("contact") ? "#contact" : "/contact/";
    primaryNav.innerHTML = (isAgencyPage ? [
      '<a href="#rental-turnaround">Void turnarounds</a>',
      '<a href="/photos/">Work</a>',
      '<a href="#agency-process">How it works</a>',
      '<a href="#agency-proof">Reviews</a>',
      '<a href="#agency-areas">Areas</a>',
      '<a href="#agency-enquiry">Enquire</a>'
    ] : [
      '<a href="/#services">Services</a>',
      '<a href="/photos/">Work</a>',
      '<a href="/letting-agent-property-maintenance/">Landlords &amp; agents</a>',
      '<a href="/#proof">Reviews</a>',
      '<a href="/areas/">Areas</a>',
      '<a href="' + contactHref + '">Contact</a>'
    ]).join("");

    var toggle = document.createElement("button");
    toggle.className = "nav-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-label", "Open navigation");
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML = "<span></span><span></span><span></span>";
    header.querySelector(".header-inner").appendChild(toggle);

    function closeNavigation() {
      header.classList.remove("nav-open");
      document.body.classList.remove("menu-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation");
    }

    toggle.addEventListener("click", function () {
      var isOpen = header.classList.toggle("nav-open");
      document.body.classList.toggle("menu-open", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });

    primaryNav.addEventListener("click", closeNavigation);
    window.addEventListener("resize", function () {
      if (window.innerWidth > 980) closeNavigation();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNavigation();
    });
  }

  function setupMobileActions() {
    var actions = document.createElement("nav");
    actions.className = "mobile-actions is-visible";
    actions.setAttribute("aria-label", "Quick contact");
    actions.innerHTML = '<a href="tel:+447912758192">Call Samson</a><a href="https://wa.me/447912758192?text=Hi%20Edvardas%2C%20could%20you%20quote%20for%20this%20job%3F%0APostcode%3A%20%0AJob%20list%3A%20%0APreferred%20timing%3A%20">WhatsApp</a>';
    var pageQuote = document.querySelector('main a[href^="https://wa.me/447912758192?text="]');
    if (pageQuote) {
      var mobileQuote = actions.lastElementChild;
      mobileQuote.href = pageQuote.href;
      mobileQuote.setAttribute("aria-label", pageQuote.getAttribute("aria-label") || "Enquire on WhatsApp");
    }
    document.body.appendChild(actions);
  }

  function scrollToHashTarget() {
    if (!window.location.hash) return;

    var id = window.location.hash.slice(1);
    var target = document.getElementById(id);
    if (!target) return;

    window.requestAnimationFrame(function () {
      target.scrollIntoView({ block: "start" });
    });
  }

  function loadGoogleTag() {
    if (document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) return;
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + GOOGLE_ADS_ID;
    document.head.appendChild(script);
  }

  function storeClickIds() {
    if (!window.SamsonConsent || !window.SamsonConsent.canMeasure()) return;
    var params = new URLSearchParams(window.location.search);
    try {
      ["gclid", "gbraid", "wbraid"].forEach(function (key) {
        var value = params.get(key);
        if (value) window.localStorage.setItem("samson_" + key, value);
      });
    } catch (error) {
      // Tracking must never interrupt browsing when storage is unavailable.
    }
  }

  function ensureHiddenField(form, name) {
    var field = form.querySelector('[name="' + name + '"]');
    if (field) return field;

    field = document.createElement("input");
    field.type = "hidden";
    field.name = name;
    form.appendChild(field);
    return field;
  }

  function createSubmissionToken() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
  }

  function setSuccessRedirect(form) {
    var token = createSubmissionToken();
    ensureHiddenField(form, "_next").value =
      "https://www.samsonhandyman.com/thank-you/?submitted=" + encodeURIComponent(token);
    try {
      window.sessionStorage.setItem("samson_pending_form_" + token, "1");
    } catch (error) {
      // Continue when session storage is unavailable; the form still needs to submit.
    }
  }

  function hydrateForm(form) {
    if (window.SamsonConsent && window.SamsonConsent.canMeasure()) {
      try {
        ["gclid", "gbraid", "wbraid"].forEach(function (key) {
          var value = window.localStorage.getItem("samson_" + key);
          if (value) ensureHiddenField(form, key).value = value;
        });
      } catch (error) {
        // The quote can still be submitted without advertising identifiers.
      }
    }

    var emailField = form.querySelector('input[name="email"]');
    var replyToField = form.querySelector("#reply-to-field, [name=\"_replyto\"]");
    if (replyToField && emailField) {
      replyToField.value = emailField.value;
    }
  }

  function validateAttachment(form) {
    var field = form.querySelector('input[type="file"][name="attachment"]');
    if (!field) return true;
    field.setCustomValidity("");
    if (!field.files || !field.files.length) return true;

    var file = field.files[0];
    var lowerName = file.name.toLowerCase();
    var allowedExtension = ALLOWED_ATTACHMENT_EXTENSIONS.some(function (extension) {
      return lowerName.endsWith(extension);
    });
    if (ALLOWED_ATTACHMENT_TYPES.indexOf(file.type) === -1 && !allowedExtension) {
      field.setCustomValidity("Choose a JPG, PNG, WebP, HEIC or HEIF image.");
    } else if (file.size > MAX_ATTACHMENT_BYTES) {
      field.setCustomValidity("Choose an image smaller than 10 MB, or send larger photos by WhatsApp.");
    }

    if (!field.checkValidity()) {
      field.reportValidity();
      return false;
    }
    return true;
  }

  function reportAdsConversion(sendTo, url, callback) {
    var completed = false;
    var finish = function () {
      if (completed) return;
      completed = true;
      if (callback) callback();
      if (url) window.location.href = url;
    };

    if (typeof window.gtag === "function") {
      window.gtag("event", "conversion", {
        send_to: sendTo,
        value: 1.0,
        currency: "GBP",
        event_callback: finish
      });
      window.setTimeout(finish, 900);
      return;
    }

    finish();
  }

  function setupContactTracking() {
    document.addEventListener("click", function (event) {
      var link = event.target.closest('a[href^="tel:"], a[href^="https://wa.me/"]');
      if (!link) return;
      if (!window.SamsonConsent || !window.SamsonConsent.canMeasure()) return;
      event.preventDefault();
      reportAdsConversion(CONTACT_CONVERSION_LABEL, link.href);
    });
  }

  function setupFormTracking() {
    document.querySelectorAll("form.quote-form").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        if (!validateAttachment(form) || !form.checkValidity()) {
          event.preventDefault();
          form.reportValidity();
          return;
        }

        if (form.dataset.adsSubmitting === "true") return;
        event.preventDefault();
        form.dataset.adsSubmitting = "true";
        hydrateForm(form);
        setSuccessRedirect(form);

        var formStatus = form.querySelector(".form-status, #form-status");
        if (formStatus) {
          formStatus.textContent = "Sending your quote request by email...";
        }

        form.submit();
      });

      var attachment = form.querySelector('input[type="file"][name="attachment"]');
      if (attachment) {
        attachment.addEventListener("change", function () {
          validateAttachment(form);
        });
      }
    });
  }

  function reportConfirmedFormSuccess() {
    if (!document.querySelector("[data-form-success]")) return;

    var token = new URLSearchParams(window.location.search).get("submitted");
    if (!token || token.length > 120) return;

    var storageKey = "samson_form_conversion_" + token;
    try {
      var pendingKey = "samson_pending_form_" + token;
      if (window.sessionStorage.getItem(pendingKey) !== "1") return;
      if (window.sessionStorage.getItem(storageKey)) return;
      window.sessionStorage.setItem(storageKey, "reported");
      window.sessionStorage.removeItem(pendingKey);
    } catch (error) {
      return;
    }

    if (window.SamsonConsent && window.SamsonConsent.canMeasure()) {
      window.gtag("event", "lead_submitted", { contact_method: "quote_form" });
    }
    reportAdsConversion(FORM_CONVERSION_LABEL);
  }

  setupNavigation();
  setupMobileActions();
  loadGoogleTag();
  storeClickIds();
  window.addEventListener("samson:consent-changed", function (event) {
    if (event.detail && event.detail.measurement) storeClickIds();
  });
  updateHeader();
  scrollToHashTarget();
  window.setTimeout(scrollToHashTarget, 250);
  window.addEventListener("scroll", updateHeader, { passive: true });
  window.addEventListener("load", scrollToHashTarget);
  window.addEventListener("hashchange", scrollToHashTarget);
  setupContactTracking();
  setupFormTracking();
  reportConfirmedFormSuccess();
})();
