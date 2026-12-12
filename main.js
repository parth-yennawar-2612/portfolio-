/*
Template Name: meskerd-responsive-portfolio-website-template
File Name: main.js
Author Name: ThemeVault
Author URI: https://www.themevault.net/
Version: 2.0

Dependency-free. Bootstrap's own bundle drives the navbar, tabs, carousel,
accordion and scrollspy; everything below replaces what jQuery and its plugins
used to do.
*/
(function () {
    "use strict";

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Tabs: Bootstrap needs a tab list around its triggers, so triggers placed in a grid use their row as the list. */
    document.querySelectorAll('[data-bs-toggle="tab"], [data-bs-toggle="pill"]').forEach(function (t) {
        if (t.closest('.nav, .list-group, [role="tablist"]')) return;
        var host = t.closest(".row") || t.parentElement.parentElement; if (host && !host.getAttribute("role")) host.setAttribute("role", "tablist");
    });
    /* Scrollspy and tabs: mark the active item on its list item, so the menu styles colour it. */
    document.addEventListener("activate.bs.scrollspy", function (e) {
        var a = e.relatedTarget; if (!a || !a.closest) return;
        var ul = a.closest(".navbar-nav, .nav, ul"); if (ul) ul.querySelectorAll("li.active").forEach(function (li) { li.classList.remove("active"); });
        var li = a.closest("li"); if (li) li.classList.add("active");
        a.classList.remove("active");
    });
    document.addEventListener("shown.bs.tab", function (e) { var a = e.target, ul = a.closest('.nav, [role="tablist"]'); if (!ul) return; ul.querySelectorAll("li").forEach(function (li) { li.classList.remove("active"); }); ul.querySelectorAll("[data-bs-toggle]").forEach(function (t) { if (t !== a) t.classList.remove("active"); }); var li = a.closest("li"); if (li) li.classList.add("active"); });
    /* An open dropdown also gets .open on its parent, for styles that use it. */
    document.addEventListener("shown.bs.dropdown", function (e) { var p = e.target.closest(".dropdown, .btn-group, .dropup") || e.target.parentElement; if (p) p.classList.add("open"); });
    document.addEventListener("hidden.bs.dropdown", function (e) { var p = e.target.closest(".dropdown, .btn-group, .dropup") || e.target.parentElement; if (p) p.classList.remove("open"); });

    /* Contact & enquiry forms: deliver to parthyennawar944@gmail.com via FormSubmit when hosted over HTTP/HTTPS, with mailto fallback for local file:// previews or offline use. */
    var TARGET_EMAIL = "parthyennawar944@gmail.com";
    var FORMSUBMIT_ENDPOINT = "https://formsubmit.co/ajax/" + TARGET_EMAIL;

    function buildMailtoHref(subject, name, email, message) {
        var bodyLines = [
            "Name: " + name,
            "Email: " + email,
            "",
            message
        ];
        return "mailto:" + TARGET_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(bodyLines.join("\n"));
    }

    function wireContactForm(form) {
        if (!form) return;
        form.addEventListener("submit", function (e) {
            e.preventDefault();
            var note = form.querySelector(".tv-form-note");
            if (note) {
                note.hidden = true;
                note.classList.remove("tv-form-note--error");
            }
            if (!form.checkValidity()) {
                form.classList.add("was-validated");
                var firstInvalid = form.querySelector(":invalid");
                if (firstInvalid) firstInvalid.focus();
                return;
            }

            var nameEl = form.querySelector("[name='name']");
            var emailEl = form.querySelector("[name='email']");
            var msgEl = form.querySelector("[name='message']");
            var btn = form.querySelector("button[type='submit']");

            var name = nameEl ? nameEl.value.trim() : "";
            var email = emailEl ? emailEl.value.trim() : "";
            var message = msgEl ? msgEl.value.trim() : "";

            var contextTitle = "";
            if (form.id === "project-form") {
                var detailHeading = document.querySelector("[data-detail-title]");
                contextTitle = detailHeading ? detailHeading.textContent.trim() : "Portfolio Enquiry";
            }
            var subject = contextTitle
                ? "Portfolio Enquiry (" + contextTitle + ") from " + name
                : "Portfolio Contact from " + name;

            var mailtoUrl = buildMailtoHref(subject, name, email, message);
            var isHttp = location.protocol === "http:" || location.protocol === "https:";

            if (!isHttp || typeof fetch !== "function") {
                if (note) {
                    note.textContent = "Opening your email app to send this message to " + TARGET_EMAIL + " (in-page delivery runs automatically when hosted over http/https).";
                    note.hidden = false;
                    note.focus();
                }
                window.location.href = mailtoUrl;
                return;
            }

            var originalHtml = btn ? btn.innerHTML : "";
            if (btn) {
                btn.disabled = true;
                btn.textContent = "Sending...";
            }

            fetch(FORMSUBMIT_ENDPOINT, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    message: message,
                    _subject: subject,
                    _replyto: email,
                    _template: "table"
                })
            })
            .then(function (res) {
                return res.json().catch(function () { return {}; }).then(function (data) {
                    return { ok: res.ok, data: data };
                });
            })
            .then(function (result) {
                var succeeded = result.ok && (result.data.success === true || result.data.success === "true");
                if (!succeeded) {
                    throw new Error((result.data && result.data.message) || "Could not deliver message.");
                }
                if (note) {
                    note.textContent = "Thank you, your message has been sent to " + TARGET_EMAIL + ". I'll reply within two working days.";
                    note.classList.remove("tv-form-note--error");
                    note.hidden = false;
                    note.focus();
                }
                form.reset();
                form.classList.remove("was-validated");
            })
            .catch(function (err) {
                if (note) {
                    note.textContent = "";
                    note.classList.add("tv-form-note--error");
                    var msg = (err && err.message && /activat/i.test(err.message))
                        ? "Form activation pending for " + TARGET_EMAIL + ". Please confirm the activation email from FormSubmit, or send directly via email: "
                        : "Direct delivery could not complete right now. Send directly via your email app: ";
                    note.appendChild(document.createTextNode(msg));
                    var a = document.createElement("a");
                    a.href = mailtoUrl;
                    a.textContent = TARGET_EMAIL;
                    note.appendChild(a);
                    note.hidden = false;
                    note.focus();
                }
            })
            .finally(function () {
                if (btn) {
                    btn.disabled = false;
                    btn.innerHTML = originalHtml;
                }
            });
        });
    }

    document.querySelectorAll("#contact-form, #project-form").forEach(wireContactForm);
})();

/* Back-to-top button: appears after 100px of scrolling, scrolls smoothly up. */
(function () {
    var toTop = document.getElementById("back-to-top");
    if (!toTop) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var toggle = function () { toTop.classList.toggle("is-visible", window.scrollY > 100); };
    toggle(); window.addEventListener("scroll", toggle, { passive: true });
    toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });
})();

/* Footer year */
(function () { var y = document.getElementById("tv-year"); if (y) y.textContent = String(new Date().getFullYear()); })();

/* No transitions while the page loads, and hover menus stay closed until the visitor moves the mouse or touches the screen, so a menu under a resting cursor doesn't flash open on page load. */
(function () {
    var body = document.body; body.classList.add("tv-nohover");
    var go = function () { requestAnimationFrame(function () { body.classList.remove("tv-preload"); }); };
    if (document.readyState === "complete") go(); else window.addEventListener("load", go);
    var release = function () { body.classList.remove("tv-nohover"); ["mousemove", "touchstart", "keydown", "wheel"].forEach(function (t) { window.removeEventListener(t, release); }); };
    ["mousemove", "touchstart", "keydown", "wheel"].forEach(function (t) { window.addEventListener(t, release, { passive: true }); });
})();

(function () {
    "use strict";
    var body = document.body;
    var panels = [].slice.call(document.querySelectorAll("[data-panels] > .mk-panel"));
    var tabs = document.querySelector("[data-tabs]");
    var links = tabs ? [].slice.call(tabs.querySelectorAll("a[href^='#']")) : [];
    var opener = null;
    var skillBarsTimer = 0;
    var skillBarsRaf = 0;
    var reduceMotionMedia = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");

    /* ---- Parchment Pothi Sound Engine (Web Audio API: page turn & page tick) ---- */
    var SOUND_KEY = "mk-parchment-sound-v1";
    var soundBtn = document.getElementById("mk-sound-toggle");
    var soundEnabled = true;
    try {
        if (localStorage.getItem(SOUND_KEY) === "0") soundEnabled = false;
    } catch (_) {}

    function syncSoundButton() {
        if (!soundBtn) return;
        soundBtn.setAttribute("aria-pressed", soundEnabled ? "true" : "false");
        var lbl = soundBtn.querySelector(".mk-sound-toggle__label");
        if (lbl) lbl.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
    }
    syncSoundButton();

    var audioCtx = null;
    var noiseBuffer = null;

    function getParchmentAudioCtx() {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === "suspended") {
            audioCtx.resume().catch(function () {});
        }
        return audioCtx;
    }

    function getNoiseBuffer(ctx) {
        if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
        var len = Math.floor(ctx.sampleRate * 0.85);
        var buf = ctx.createBuffer(1, len, ctx.sampleRate);
        var data = buf.getChannelData(0);
        var lastOut = 0;
        for (var i = 0; i < len; i++) {
            var white = Math.random() * 2 - 1;
            /* Gently warmed pink-tinted noise so paper rustle sounds natural and never harsh */
            lastOut = (lastOut + 0.08 * white) / 1.08;
            data[i] = white * 0.55 + lastOut * 2.2;
        }
        noiseBuffer = buf;
        return buf;
    }

    function canPlayParchmentSound() {
        return soundEnabled && body.classList.contains("theme-parchment");
    }

    function canPlayDigitalSound() {
        return soundEnabled && body.classList.contains("theme-nordic");
    }

    /* Futuristic cyber glass tap sound for Digital theme */
    function playDigitalClick() {
        if (!canPlayDigitalSound()) return;
        var ctx = getParchmentAudioCtx();
        if (!ctx) return;
        try {
            var now = ctx.currentTime;
            var osc1 = ctx.createOscillator();
            var osc2 = ctx.createOscillator();
            var gain = ctx.createGain();
            osc1.type = "sine";
            osc2.type = "triangle";
            osc1.frequency.setValueAtTime(1180, now);
            osc1.frequency.exponentialRampToValueAtTime(1680, now + 0.028);
            osc2.frequency.setValueAtTime(590, now);
            osc2.frequency.exponentialRampToValueAtTime(840, now + 0.028);
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.linearRampToValueAtTime(0.055, now + 0.004);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);
            osc1.connect(gain);
            osc2.connect(gain);
            gain.connect(ctx.destination);
            osc1.start(now);
            osc2.start(now);
            osc1.stop(now + 0.052);
            osc2.stop(now + 0.052);
        } catch (_) {}
    }

    /* Holographic phase-sweep / target-lock chime for Digital transitions */
    function playDigitalTransition(isZoom) {
        if (!canPlayDigitalSound()) return;
        var ctx = getParchmentAudioCtx();
        if (!ctx) return;
        try {
            var now = ctx.currentTime;

            /* 1. Filtered airy holo whoosh */
            var src = ctx.createBufferSource();
            src.buffer = getNoiseBuffer(ctx);
            var bp = ctx.createBiquadFilter();
            bp.type = "bandpass";
            bp.frequency.setValueAtTime(isZoom ? 700 : 480, now);
            bp.frequency.exponentialRampToValueAtTime(isZoom ? 3200 : 2400, now + 0.24);
            bp.Q.setValueAtTime(2.2, now);
            var nGain = ctx.createGain();
            nGain.gain.setValueAtTime(0.0001, now);
            nGain.gain.linearRampToValueAtTime(0.05, now + 0.07);
            nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
            src.connect(bp);
            bp.connect(nGain);
            nGain.connect(ctx.destination);
            src.start(now, 0.02, 0.3);

            /* 2. Soft cyber harmonic synth glide / lock chime */
            var freqs = isZoom ? [523.25, 659.25, 783.99] : [330, 495];
            freqs.forEach(function (f, idx) {
                var t0 = now + idx * 0.045;
                var o = ctx.createOscillator();
                var g = ctx.createGain();
                o.type = "sine";
                o.frequency.setValueAtTime(f * 0.92, t0);
                o.frequency.exponentialRampToValueAtTime(f, t0 + 0.11);
                g.gain.setValueAtTime(0.0001, t0);
                g.gain.linearRampToValueAtTime(0.036, t0 + 0.02);
                g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
                o.connect(g);
                g.connect(ctx.destination);
                o.start(t0);
                o.stop(t0 + 0.26);
            });
        } catch (_) {}
    }

    function playThemeClickSound() {
        if (canPlayParchmentSound()) playParchmentPageTick();
        else if (canPlayDigitalSound()) playDigitalClick();
    }

    function playThemeTransitionSound(isZoom) {
        if (canPlayParchmentSound()) playParchmentPageTurn(isZoom);
        else if (canPlayDigitalSound()) playDigitalTransition(isZoom);
    }

    /* Crisp dry tap/tick on a palm-leaf page */
    function playParchmentPageTick() {
        if (!canPlayParchmentSound()) return;
        var ctx = getParchmentAudioCtx();
        if (!ctx) return;
        try {
            var now = ctx.currentTime;

            /* 1. Soft organic wooden/palm-leaf tap body */
            var osc = ctx.createOscillator();
            var tapGain = ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(540, now);
            osc.frequency.exponentialRampToValueAtTime(185, now + 0.026);
            tapGain.gain.setValueAtTime(0.0001, now);
            tapGain.gain.linearRampToValueAtTime(0.095, now + 0.002);
            tapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
            osc.connect(tapGain);
            tapGain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.036);

            /* 2. Dry fibrous page-surface click transient */
            var src = ctx.createBufferSource();
            src.buffer = getNoiseBuffer(ctx);
            var bp = ctx.createBiquadFilter();
            bp.type = "bandpass";
            bp.frequency.setValueAtTime(2550, now);
            bp.Q.setValueAtTime(1.8, now);
            var nGain = ctx.createGain();
            nGain.gain.setValueAtTime(0.0001, now);
            nGain.gain.linearRampToValueAtTime(0.075, now + 0.002);
            nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);
            src.connect(bp);
            bp.connect(nGain);
            nGain.connect(ctx.destination);
            src.start(now, Math.random() * 0.25, 0.03);
        } catch (_) {}
    }

    /* Realistic multi-stage palm-leaf page turn */
    function playParchmentPageTurn(isZoom) {
        if (!canPlayParchmentSound()) return;
        var ctx = getParchmentAudioCtx();
        if (!ctx) return;
        try {
            var now = ctx.currentTime;
            var buf = getNoiseBuffer(ctx);
            var volScale = isZoom ? 0.82 : 1;

            /* Stage 1: Gentle leaf lift whisper */
            var liftSrc = ctx.createBufferSource();
            liftSrc.buffer = buf;
            var liftFilter = ctx.createBiquadFilter();
            liftFilter.type = "bandpass";
            liftFilter.frequency.setValueAtTime(isZoom ? 2600 : 2200, now);
            liftFilter.frequency.exponentialRampToValueAtTime(1400, now + 0.16);
            liftFilter.Q.setValueAtTime(1.1, now);
            var liftGain = ctx.createGain();
            liftGain.gain.setValueAtTime(0.0001, now);
            liftGain.gain.linearRampToValueAtTime(0.075 * volScale, now + 0.045);
            liftGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
            liftSrc.connect(liftFilter);
            liftFilter.connect(liftGain);
            liftGain.connect(ctx.destination);
            liftSrc.start(now, 0.05, 0.2);

            /* Stage 2: Main curved page sweep */
            var sweepSrc = ctx.createBufferSource();
            sweepSrc.buffer = buf;
            var sweepFilter = ctx.createBiquadFilter();
            sweepFilter.type = "bandpass";
            sweepFilter.frequency.setValueAtTime(1550, now + 0.07);
            sweepFilter.frequency.exponentialRampToValueAtTime(760, now + 0.44);
            sweepFilter.Q.setValueAtTime(0.85, now + 0.07);
            var sweepGain = ctx.createGain();
            sweepGain.gain.setValueAtTime(0.0001, now + 0.06);
            sweepGain.gain.linearRampToValueAtTime(0.14 * volScale, now + 0.21);
            sweepGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
            sweepSrc.connect(sweepFilter);
            sweepFilter.connect(sweepGain);
            sweepGain.connect(ctx.destination);
            sweepSrc.start(now + 0.06, 0.18, 0.45);

            /* Stage 3: Soft warm leaf settle onto the stack */
            var settleSrc = ctx.createBufferSource();
            settleSrc.buffer = buf;
            var settleFilter = ctx.createBiquadFilter();
            settleFilter.type = "lowpass";
            settleFilter.frequency.setValueAtTime(620, now + 0.34);
            settleFilter.frequency.exponentialRampToValueAtTime(260, now + 0.58);
            var settleGain = ctx.createGain();
            settleGain.gain.setValueAtTime(0.0001, now + 0.34);
            settleGain.gain.linearRampToValueAtTime(0.065 * volScale, now + 0.41);
            settleGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.59);
            settleSrc.connect(settleFilter);
            settleFilter.connect(settleGain);
            settleGain.connect(ctx.destination);
            settleSrc.start(now + 0.34, 0.35, 0.28);
        } catch (_) {}
    }

    if (soundBtn) {
        soundBtn.addEventListener("click", function () {
            soundEnabled = !soundEnabled;
            syncSoundButton();
            try { localStorage.setItem(SOUND_KEY, soundEnabled ? "1" : "0"); } catch (_) {}
            if (soundEnabled) {
                getParchmentAudioCtx();
                playThemeClickSound();
            }
        });
    }

    ["pointerdown", "keydown"].forEach(function (evName) {
        window.addEventListener(evName, function unlockOnce() {
            if (soundEnabled && (body.classList.contains("theme-parchment") || body.classList.contains("theme-nordic"))) {
                getParchmentAudioCtx();
            }
            window.removeEventListener(evName, unlockOnce, true);
        }, true);
    });

    function resetSkillBars() {
        clearTimeout(skillBarsTimer);
        if (skillBarsRaf) cancelAnimationFrame(skillBarsRaf);
        skillBarsTimer = 0;
        skillBarsRaf = 0;
        var skillsPanel = document.getElementById("skills");
        if (!skillsPanel) return;
        skillsPanel.classList.remove("is-bars-ready");
        skillsPanel.querySelectorAll(".mk-skill-level").forEach(function (item) {
            var pctEl = item.querySelector(".mk-skill-level__pct");
            var track = item.querySelector(".mk-skill-level__track");
            if (!pctEl) return;
            var target = pctEl.getAttribute("data-target");
            if (target === null) {
                target = (track && track.getAttribute("aria-valuenow")) || pctEl.textContent.replace(/[^0-9]/g, "") || "0";
                pctEl.setAttribute("data-target", target);
            }
            if (!(reduceMotionMedia && reduceMotionMedia.matches)) {
                pctEl.textContent = "0%";
            } else {
                pctEl.textContent = target + "%";
            }
        });
    }

    function animateSkillBars(skillsPanel) {
        if (!skillsPanel) return;
        resetSkillBars();
        if (reduceMotionMedia && reduceMotionMedia.matches) {
            skillsPanel.classList.add("is-bars-ready");
            return;
        }
        var items = [].slice.call(skillsPanel.querySelectorAll(".mk-skill-level"));
        var targets = items.map(function (item) {
            var pctEl = item.querySelector(".mk-skill-level__pct");
            return {
                el: pctEl,
                val: pctEl ? parseInt(pctEl.getAttribute("data-target") || "0", 10) : 0
            };
        });
        skillBarsTimer = setTimeout(function () {
            if (!skillsPanel.classList.contains("is-open")) return;
            if (body.classList.contains("tv-preload")) {
                body.classList.remove("tv-preload");
            }
            void skillsPanel.offsetWidth;
            skillsPanel.classList.add("is-bars-ready");
            var start = performance.now();
            var duration = 1850;
            var stagger = 150;
            function step(now) {
                var allDone = true;
                targets.forEach(function (entry, idx) {
                    if (!entry.el) return;
                    var elapsed = now - start - idx * stagger;
                    if (elapsed <= 0) {
                        entry.el.textContent = "0%";
                        allDone = false;
                        return;
                    }
                    var t = Math.min(1, elapsed / duration);
                    var eased = 1 - Math.pow(1 - t, 3);
                    entry.el.textContent = Math.round(entry.val * eased) + "%";
                    if (t < 1) allDone = false;
                });
                if (!allDone && skillsPanel.classList.contains("is-open")) {
                    skillBarsRaf = requestAnimationFrame(step);
                } else {
                    skillBarsRaf = 0;
                }
            }
            skillBarsRaf = requestAnimationFrame(step);
        }, 420);
    }

    panels.forEach(function (p) { p.setAttribute("inert", ""); p.setAttribute("aria-hidden", "true"); });

    function schedulePanelLeave(panel) {
        if (!panel || (reduceMotionMedia && reduceMotionMedia.matches)) return;
        if (panel._leaveTimer) clearTimeout(panel._leaveTimer);
        panel.classList.add("is-leaving");
        panel._leaveTimer = setTimeout(function () {
            panel.classList.remove("is-leaving");
            panel._leaveTimer = 0;
        }, 1360);
    }

    function show(id, focus, silentSound) {
        var next = panels.filter(function (p) { return p.id === id; })[0];
        if (!next) return false;
        var alreadyOpen = next.classList.contains("is-open");
        var current = panels.filter(function (p) { return p.classList.contains("is-open") && p !== next; })[0];
        panels.forEach(function (p) {
            var on = p === next;
            if (on && p._leaveTimer) { clearTimeout(p._leaveTimer); p._leaveTimer = 0; }
            if (p !== current) p.classList.remove("is-leaving");
            p.classList.toggle("is-open", on);
            if (on) {
                p.removeAttribute("inert");
                p.removeAttribute("aria-hidden");
                p.style.animation = "none";
                void p.offsetWidth;
                p.style.animation = "";
            } else {
                p.setAttribute("inert", "");
                p.setAttribute("aria-hidden", "true");
            }
        });
        schedulePanelLeave(current);
        if (!silentSound && !alreadyOpen) {
            playThemeTransitionSound(id === "detail");
        }
        body.classList.add("is-article-visible");
        links.forEach(function (a) { var on = a.getAttribute("href") === "#" + id; a.classList.toggle("is-current", on); if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
        next.scrollTop = 0;
        if (id === "skills") animateSkillBars(next); else resetSkillBars();
        if (focus) next.focus({ preventScroll: true });
        return true;
    }
    function hide(push, silentSound) {
        if (!body.classList.contains("is-article-visible")) return;
        if (push) history.pushState(null, "", location.pathname + location.search);
        var current = panels.filter(function (p) { return p.classList.contains("is-open"); })[0];
        panels.forEach(function (p) { p.classList.remove("is-open"); p.setAttribute("inert", ""); p.setAttribute("aria-hidden", "true"); });
        schedulePanelLeave(current);
        if (!silentSound && current) playThemeTransitionSound(false);
        resetSkillBars();
        body.classList.remove("is-article-visible");
        links.forEach(function (a) { a.classList.remove("is-current"); a.removeAttribute("aria-current"); });
        if (opener && opener.focus) opener.focus({ preventScroll: true });
        opener = null;
    }
    var isPanel = function (id) { return panels.some(function (p) { return p.id === id; }); };

    var DETAILS = {
        "roamroot": {
            sectionId: "projects",
            sectionLabel: "Projects",
            title: "RoamRoot",
            category: "Live Web App",
            timeline: "Live · Vercel",
            focus: "Travel Guide & Trip Planner",
            liveUrl: "https://roamroots.vercel.app/",
            summary: "Travel guide and trip planner web application with an Explorer Menu, city and landmark search, Near Me discovery, curated Trip Suggestions, and personal trip management.",
            paragraphs: [
                "RoamRoot opens with a branded welcome screen and transitions into an Explorer Menu where travelers can search any city, district, state, country, or tourist landmark for photos, guides, and Street View.",
                "The workspace sidebar organizes Explorer Menu, Trip Suggestions, Make a Trip, My Trips, host profile, settings, and theme toggle into a clean, responsive dashboard."
            ],
            highlights: [
                "Welcome screen with audio greeting toggle and guided entry",
                "Search Guide and Near Me discovery for cities and landmarks",
                "Dedicated sections for Trip Suggestions, Make a Trip, and My Trips"
            ],
            image: "project-roamroot-1.jpg",
            alt: "RoamRoot welcome screen showing the RoamRoot Travel Guide and Trip Planner branding and Proceed button",
            caption: "RoamRoot — Welcome Screen",
            image2: "project-roamroot-2.jpg",
            alt2: "RoamRoot Explorer Menu showing the city and landmark search bar, Near Me option, Trip Suggestions, Make a Trip, and My Trips navigation",
            caption2: "RoamRoot — Explorer Menu & Trip Dashboard"
        },
        "undertalks": {
            sectionId: "projects",
            sectionLabel: "Projects",
            title: "Undertalks",
            category: "Live Web App",
            timeline: "Live · Vercel",
            focus: "College Mentorship & Student Hub",
            liveUrl: "https://under-talks-vsqy.vercel.app/",
            summary: "College mentorship and student hub featuring password- and QR-protected College Rooms, Host Console controls, Faculty & Notes boards, campus behaviour suggestions, and group chats.",
            paragraphs: [
                "Undertalks connects seniors and classmates around campus-specific rooms—such as Dr. D. Y. Patil College of Engineering and Innovation—with password protection, CAPTCHA verification, and QR code room sharing.",
                "Inside each room, students can collaborate across Behaviour & Suggestions, Faculty, and Notes tabs alongside real-time Chats & Groups and host management tools."
            ],
            highlights: [
                "Password- and QR-secured College Rooms with Host Console controls",
                "Structured spaces for Behaviour & Suggestions, Faculty, and Notes",
                "Built-in Chats & Groups with room invites and QR scanning"
            ],
            image: "project-undertalks-1.jpg",
            alt: "Undertalks welcome screen showing the crest emblem, College Mentorship and Knowledge tagline, and Proceed button",
            caption: "Undertalks — Welcome Screen",
            image2: "project-undertalks-2.jpg",
            alt2: "Undertalks College Rooms and Student Hub showing the Dr. D. Y. Patil College of Engineering and Innovation room with QR and Security, Host Console, Behaviour, Faculty, Notes, and Chats",
            caption2: "Undertalks — College Rooms & Student Hub"
        },
        "airaware": {
            sectionId: "projects",
            sectionLabel: "Projects",
            title: "AirAware",
            category: "Live Web App",
            timeline: "Live · Vercel",
            focus: "CPCB AQI · Gemini AI · UN SDGs",
            liveUrl: "https://air-aware-neon.vercel.app/",
            summary: "Multilingual air quality window (English, Hindi, Marathi) offering a 5-second outdoor verdict, -24h to +72h Time Dial, Ask AirAware powered by Gemini, and UN SDG 3, 11 & 13 action guidance.",
            paragraphs: [
                "AirAware translates raw CPCB AQI and pollutant readings into an immediate 5-Second Verdict, paired with an interactive -24h to +72h Time Dial, Activity Planner, Health Shield, and Breath Meter.",
                "It also includes Ask AirAware powered by Gemini with Firebase AI Logic & App Check, multilingual support (EN, हिंदी, मराठी), and practical action guidance aligned with UN SDGs 3, 11, and 13."
            ],
            highlights: [
                "Live city AQI dashboard with 5-Second Verdict and -24h to +72h Time Dial",
                "Ask AirAware Q&A assistant using Gemini, Firebase AI Logic & App Check",
                "Multilingual switcher (EN / हिं / मर) and UN SDG 3, 11, and 13 impact cards"
            ],
            image: "project-airaware-1.jpg",
            alt: "AirAware dashboard showing CPCB AQI 96 Satisfactory, 5-Second Verdict, Time Dial from -24h to +72h, and Activity Planner cards",
            caption: "AirAware — The Air Window & 5-Second Verdict",
            image2: "project-airaware-2.jpg",
            alt2: "AirAware Ask AirAware AI assistant powered by Gemini and Firebase AI Logic alongside UN Sustainable Development Goals 3, 11, and 13 cards",
            caption2: "AirAware — Ask AirAware & UN Sustainable Development Goals"
        },
        "jee-advanced-2026": {
            sectionId: "achievements",
            sectionLabel: "Achievements",
            title: "JEE Advanced 2026",
            category: "Academic Achievement",
            timeline: "2026",
            focus: "Computer Engineering",
            summary: "Appeared for JEE Advanced 2026 and joined Dr. D. Y. Patil College of Engineering and Innovation in Computer Engineering.",
            paragraphs: [
                "Preparing for JEE Advanced required sustained practice across multi-concept problems in calculus, algebra, mechanics, electromagnetism, and physical chemistry.",
                "Appearing for the exam in 2026 built a strong foundation for undergraduate studies in Computer Engineering, where mathematical rigor translates directly into algorithms, systems design, and data-driven software."
            ],
            highlights: [
                "Solved timed full-length problem sets across Physics, Chemistry, and Mathematics",
                "Transitioned analytical foundations directly into Computer Engineering coursework"
            ],
            image: "",
            alt: "",
            caption: ""
        },
        "imo-level-2": {
            sectionId: "achievements",
            sectionLabel: "Achievements",
            title: "IMO Level 2 Qualifier",
            category: "Mathematics Olympiad",
            timeline: "School",
            focus: "Analytical Problem-Solving",
            summary: "Qualified for Level 2 of the International Mathematics Olympiad (IMO) through competitive mathematical reasoning.",
            paragraphs: [
                "Advancing past the first round of the International Mathematics Olympiad required speed and accuracy on non-routine problems in number theory, combinatorics, geometry, and logical reasoning.",
                "Preparing for olympiad-level questions sharpened the structured thinking I now apply to algorithms and statistical modeling."
            ],
            highlights: [
                "Cleared Level 1 to advance among top regional mathematics qualifiers",
                "Practiced proof-style reasoning across combinatorics, algebra, and geometry",
                "Recognized during the school felicitation ceremony at Arya Chanakya Vidyadham"
            ],
            image: "achievement-felicitation.jpg",
            alt: "Parth Yennawar in a dark blazer receiving a red felicitation gift on stage at Arya Chanakya Vidyadham",
            caption: "IMO Level 2 Qualifier — Academic Felicitation"
        },
        "student-council": {
            sectionId: "achievements",
            sectionLabel: "Achievements",
            title: "School President & Council Head",
            category: "Student Leadership",
            timeline: "School",
            focus: "Governance & Event Coordination",
            summary: "Served as School President and Head of the Student Council, organizing student initiatives and coordinating school assemblies.",
            paragraphs: [
                "As School President and Student Council Head, I represented the student body in planning academic events, cultural assemblies, and peer coordination across grades.",
                "Leading council meetings and addressing school gatherings taught me how to delegate responsibilities, listen to feedback, and keep large student teams aligned."
            ],
            highlights: [
                "Led student council planning for annual functions, Teachers' Day, and assemblies",
                "Acted as liaison between students and faculty for day-to-day campus initiatives",
                "Anchored formal school programs and represented the student body on stage"
            ],
            image: "achievement-council.jpg",
            alt: "Parth Yennawar in a yellow turban and cream waistcoat speaking at a decorated school podium",
            caption: "School President & Council Head — Podium Address"
        },
        "elocution-debate": {
            sectionId: "achievements",
            sectionLabel: "Achievements",
            title: "1st Place — Elocution & Debate",
            category: "Public Speaking",
            timeline: "School",
            focus: "Oratory & Structured Argumentation",
            summary: "Won 1st place in elocution and debate competitions, pairing structured arguments with confident stage delivery.",
            paragraphs: [
                "Competing in inter-school elocution and debate events such as the Jaganmata Sharda Elocution Competition required researching complex topics, anticipating counterarguments, and delivering speeches within strict time limits.",
                "That experience carries directly into technical presentations, project demos, and collaborative team discussions."
            ],
            highlights: [
                "Placed 1st in competitive elocution and structured debate rounds",
                "Crafted concise opening statements and evidence-backed rebuttals",
                "Balanced vocal modulation, pacing, and audience engagement on stage"
            ],
            image: "achievement-elocution.jpg",
            alt: "Parth Yennawar speaking into a microphone on stage in front of the Jaganmata Sharda Elocution Competition banner",
            caption: "1st Place — Jaganmata Sharda Elocution Competition"
        },
        "shivaji-maharaj-productions": {
            sectionId: "achievements",
            sectionLabel: "Achievements",
            title: "Stage Role: Chhatrapati Shivaji Maharaj",
            category: "Stage Role (Theatre)",
            timeline: "8 Productions",
            focus: "Historical Drama & Characterization",
            summary: "Cast in the lead historical role of Chhatrapati Shivaji Maharaj across eight full-length stage productions.",
            paragraphs: [
                "Portraying Chhatrapati Shivaji Maharaj across eight separate productions demanded historical study, clear Marathi diction, commanding stage posture, and coordination with large ensemble casts.",
                "Repeatedly stepping into a demanding dramatic lead taught discipline in rehearsal, cue timing, and sustaining focus in front of live audiences."
            ],
            highlights: [
                "Performed the lead dramatic role across eight distinct theatrical stagings",
                "Rehearsed ensemble blocking, voice projection, and period dialogue delivery",
                "Collaborated with directors, costume teams, and co-actors for live stage runs"
            ],
            image: "achievement-shivaji.jpg",
            alt: "Parth Yennawar in white and maroon royal costume portraying Chhatrapati Shivaji Maharaj alongside a co-actor on stage",
            caption: "Stage Role: Chhatrapati Shivaji Maharaj — Historical Drama"
        },
        "theatre-mime-bharud": {
            sectionId: "achievements",
            sectionLabel: "Achievements",
            title: "Comedy, Mime & Bharud",
            category: "Stage Performance",
            timeline: "9th Grade+",
            focus: "Theatre, Mime & Folk Tradition",
            summary: "Performed in comedy plays, mime, and traditional Maharashtrian bharud across school and cultural stages from 9th grade onward.",
            paragraphs: [
                "Beginning in 9th grade, I explored contrasting performance styles—from silent physical storytelling in mime to comic timing in ensemble plays and musical storytelling in traditional bharud.",
                "Performing bharud blended vocal rhythm, humor, and social commentary into an energetic folk format."
            ],
            highlights: [
                "Performed traditional Maharashtrian bharud combining narration, rhythm, and song",
                "Built non-verbal expression and timing through solo and group mime pieces",
                "Appeared in ensemble comedy productions across school and cultural festivals"
            ],
            image: "achievement-bharud.jpg",
            alt: "Parth Yennawar in orange traditional attire and turban performing Bharud at a stage microphone",
            caption: "Comedy, Mime & Bharud — Cultural Stage Performance"
        },
        "music-and-instruments": {
            sectionId: "achievements",
            sectionLabel: "Achievements",
            title: "Vocals, Flute, Harmonium & Tabla",
            category: "Music",
            timeline: "4th Grade+",
            focus: "Vocals & Multi-Instrument Practice",
            summary: "Started stage singing in 4th grade; recorded vocal tracks and trained on flute, harmonium, and tabla.",
            paragraphs: [
                "My musical journey began with stage singing in 4th grade in my village. During the pandemic, I spent hours recording vocal tracks at home and experimenting with melodic arrangements.",
                "Alongside vocals, learning the flute, harmonium, and tabla gave me practical intuition for melody, harmonic accompaniment, and rhythmic cycles."
            ],
            highlights: [
                "First live stage vocal performance in 4th grade, followed by regular school performances",
                "Recorded independent vocal covers and melodic sketches during the pandemic",
                "Trained across flute, harmonium, and tabla to understand both melody and rhythm"
            ],
            image: "music-instruments.svg",
            alt: "Illustration of a bansuri flute, harmonium keyboard, and pair of tabla drums",
            caption: "Vocals, Flute, Harmonium & Tabla — Musical Practice"
        }
    };

    function fillDetail(key) {
        var data = DETAILS[key];
        if (!data) return false;
        var set = function (sel, fn) { var el = document.querySelector(sel); if (el) fn(el); };
        set("[data-detail-title]", function (el) { el.textContent = data.title; });
        set("[data-detail-crumb]", function (el) { el.textContent = data.title; });
        set("[data-detail-section-link]", function (el) {
            el.textContent = data.sectionLabel;
            el.setAttribute("href", "#" + data.sectionId);
        });
        set("[data-detail-place]", function (el) { el.textContent = data.category; });
        set("[data-detail-season]", function (el) { el.textContent = data.timeline; });
        set("[data-detail-focus]", function (el) { el.textContent = data.focus; });
        set("[data-detail-summary]", function (el) { el.textContent = data.summary; });
        set("[data-detail-body]", function (el) {
            el.innerHTML = "";
            data.paragraphs.forEach(function (text) {
                var p = document.createElement("p");
                p.textContent = text;
                el.appendChild(p);
            });
        });
        set("[data-detail-highlights]", function (el) {
            el.innerHTML = "";
            data.highlights.forEach(function (item) {
                var li = document.createElement("li");
                li.textContent = item;
                el.appendChild(li);
            });
        });
        set("[data-detail-back]", function (el) {
            el.setAttribute("href", "#" + data.sectionId);
            var span = el.querySelector("span");
            if (span) span.textContent = "Back to " + data.sectionLabel;
        });
        set("[data-detail-live]", function (el) {
            if (data.liveUrl) {
                el.setAttribute("href", data.liveUrl);
                el.hidden = false;
            } else {
                el.removeAttribute("href");
                el.hidden = true;
            }
        });
        var hasPhoto1 = Boolean(data.image);
        var hasPhoto2 = Boolean(data.image2);
        var hasAnyPhoto = hasPhoto1 || hasPhoto2;
        set(".mk-project__body", function (el) { el.classList.toggle("is-no-photo", !hasAnyPhoto); });
        set("[data-detail-media]", function (el) { el.hidden = !hasAnyPhoto; });
        set("[data-detail-print-1]", function (el) { el.hidden = !hasPhoto1; });
        set("[data-detail-caption]", function (el) { el.textContent = data.caption || ""; });
        set("[data-detail-photo]", function (el) {
            if (hasPhoto1) {
                el.src = data.image;
                el.alt = data.alt || "";
            } else {
                el.removeAttribute("src");
                el.alt = "";
            }
        });
        set("[data-detail-print-2]", function (el) { el.hidden = !hasPhoto2; });
        set("[data-detail-caption-2]", function (el) { el.textContent = data.caption2 || ""; });
        set("[data-detail-photo-2]", function (el) {
            if (hasPhoto2) {
                el.src = data.image2;
                el.alt = data.alt2 || "";
            } else {
                el.removeAttribute("src");
                el.alt = "";
            }
        });
        return true;
    }

    var OWNER_EMAIL = "parthyennawar944@gmail.com";
    var OWNER_PASS_HASH = "f77f592f1cca27cb1abd1368992cb824c99d5802108d0a6e28a483c1f870874b";
    var OWNER_AUTH_KEY = "mk-owner-auth-v1";
    var OWNER_EDIT_MODE_KEY = "mk-owner-edit-mode-v1";
    var SITE_STATE_KEY = "mk-owner-site-state-v1";
    var LEGACY_UPCOMING_KEY = "mk-owner-upcoming-projects-v1";

    function sha256Hex(str) {
        function rotr(n, x) { return (x >>> n) | (x << (32 - n)); }
        var bytes = unescape(encodeURIComponent(str));
        var words = [], i;
        for (i = 0; i < bytes.length; i++) {
            words[i >> 2] = (words[i >> 2] || 0) | (bytes.charCodeAt(i) << (24 - (i % 4) * 8));
        }
        var bitLen = bytes.length * 8;
        words[bitLen >> 5] = (words[bitLen >> 5] || 0) | (0x80 << (24 - (bitLen % 32)));
        words[(((bitLen + 64) >> 9) << 4) + 15] = bitLen;
        var K = [
            0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
            0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
            0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
            0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
            0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
            0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
            0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
            0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
        ];
        var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
        var w = new Array(64);
        for (i = 0; i < words.length; i += 16) {
            var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
            for (var t = 0; t < 64; t++) {
                if (t < 16) w[t] = words[i + t] || 0;
                else {
                    var s0 = rotr(7, w[t - 15]) ^ rotr(18, w[t - 15]) ^ (w[t - 15] >>> 3);
                    var s1 = rotr(17, w[t - 2]) ^ rotr(19, w[t - 2]) ^ (w[t - 2] >>> 10);
                    w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
                }
                var S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
                var ch = (e & f) ^ ((~e) & g);
                var temp1 = (h + S1 + ch + K[t] + w[t]) | 0;
                var S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
                var maj = (a & b) ^ (a & c) ^ (b & c);
                var temp2 = (S0 + maj) | 0;
                h = g; g = f; f = e; e = (d + temp1) | 0;
                d = c; c = b; b = a; a = (temp1 + temp2) | 0;
            }
            H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
            H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
        }
        return H.map(function (v) { return ("00000000" + (v >>> 0).toString(16)).slice(-8); }).join("");
    }

    function isOwnerAuthenticated() {
        try { return sessionStorage.getItem(OWNER_AUTH_KEY) === "1"; } catch (_) { return false; }
    }
    function setOwnerAuthenticated(val) {
        try {
            if (val) {
                sessionStorage.setItem(OWNER_AUTH_KEY, "1");
                sessionStorage.setItem(OWNER_EDIT_MODE_KEY, "1");
            } else {
                sessionStorage.removeItem(OWNER_AUTH_KEY);
                sessionStorage.removeItem(OWNER_EDIT_MODE_KEY);
            }
        } catch (_) {}
    }
    function isOwnerEditMode() {
        if (!isOwnerAuthenticated()) return false;
        try { return sessionStorage.getItem(OWNER_EDIT_MODE_KEY) !== "0"; } catch (_) { return true; }
    }
    function setOwnerEditMode(on) {
        try { sessionStorage.setItem(OWNER_EDIT_MODE_KEY, on ? "1" : "0"); } catch (_) {}
    }

    function readSiteState() {
        var fallback = { textEdits: {}, imageEdits: {}, linkEdits: {}, deletedIds: [], createdItems: [] };
        try {
            var raw = localStorage.getItem(SITE_STATE_KEY);
            var parsed = raw ? JSON.parse(raw) : null;
            if (parsed && typeof parsed === "object") {
                return {
                    textEdits: parsed.textEdits && typeof parsed.textEdits === "object" ? parsed.textEdits : {},
                    imageEdits: parsed.imageEdits && typeof parsed.imageEdits === "object" ? parsed.imageEdits : {},
                    linkEdits: parsed.linkEdits && typeof parsed.linkEdits === "object" ? parsed.linkEdits : {},
                    deletedIds: Array.isArray(parsed.deletedIds) ? parsed.deletedIds : [],
                    createdItems: Array.isArray(parsed.createdItems) ? parsed.createdItems : []
                };
            }
            var legacyRaw = localStorage.getItem(LEGACY_UPCOMING_KEY);
            var legacy = legacyRaw ? JSON.parse(legacyRaw) : [];
            if (Array.isArray(legacy) && legacy.length) {
                fallback.createdItems = legacy.map(function (item) {
                    item.kind = item.kind || "upcoming-project";
                    return item;
                });
            }
        } catch (_) {}
        return fallback;
    }

    function writeSiteState(state) {
        try {
            localStorage.setItem(SITE_STATE_KEY, JSON.stringify(state));
            return true;
        } catch (_) {
            return false;
        }
    }

    function slugifyProjectKey(text, index) {
        var slug = String(text || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        return slug || ("item-" + (index + 1));
    }

    function getEditableTextValue(el) {
        var clone = el.cloneNode(true);
        clone.querySelectorAll(".mk-avail__lamp, .mk-live-dot, .mk-upcoming-dot, .owner-del-btn, .owner-img-btn, .owner-link-btn").forEach(function (n) { n.remove(); });
        return clone.textContent.trim();
    }

    function setEditableTextValue(el, value) {
        var preserved = [];
        [].slice.call(el.children).forEach(function (ch) {
            if (ch.classList.contains("mk-avail__lamp") || ch.classList.contains("mk-live-dot") || ch.classList.contains("mk-upcoming-dot")) {
                preserved.push(ch);
            }
        });
        var controls = [].slice.call(el.querySelectorAll(":scope > .owner-del-btn, :scope > .owner-link-btn"));
        el.textContent = "";
        preserved.forEach(function (p) { el.appendChild(p); });
        el.appendChild(document.createTextNode(value));
        controls.forEach(function (c) { el.appendChild(c); });
    }

    function syncSkillBarFromPctEl(pctEl) {
        var li = pctEl.closest(".mk-skill-level");
        if (!li) return;
        var num = Math.max(0, Math.min(100, parseInt(pctEl.textContent.replace(/[^0-9]/g, ""), 10) || 0));
        pctEl.setAttribute("data-target", String(num));
        var track = li.querySelector(".mk-skill-level__track");
        var fill = li.querySelector(".mk-skill-level__fill");
        if (track) track.setAttribute("aria-valuenow", String(num));
        if (fill) fill.style.setProperty("--level", num + "%");
    }

    /* Stamp immutable IDs onto static elements before any dynamic rendering or deletions */
    (function indexStaticOwnerTargets() {
        var mainEl = document.querySelector("main");
        if (!mainEl) return;

        var itemIdx = 0;
        mainEl.querySelectorAll(
            "#intro .mk-photo-frame, #projects .mk-card, #skills .mk-skill-card, #skills .mk-skill-level, #skills .mk-chips li, #education .mk-edu-card, #achievements .mk-card, #contact .mk-socials a"
        ).forEach(function (el) {
            if (!el.getAttribute("data-owner-item")) {
                el.setAttribute("data-owner-item", "so-" + (itemIdx++));
            }
        });

        var textIdx = 0;
        var textSelector = [
            ".mk-hero .mk-eyebrow", ".mk-hero h1", ".mk-hero .mk-lede", ".mk-hero .mk-slide figcaption",
            "#intro h2", "#intro .mk-intro__text p",
            "#projects h2", "#projects .mk-section-sub", "#projects .mk-card h3", "#projects .mk-card .gallery-content > p", "#projects .mk-live-label", "#projects .mk-upcoming-label", "#projects .mk-tags li",
            "#skills h2", "#skills .mk-skill-card h3", "#skills .mk-skill-card > p", "#skills .mk-learning-label", "#skills .mk-skill-level__name", "#skills .mk-skill-level__pct", "#skills .mk-chips li",
            "#education h2", "#education .mk-edu-card__meta span", "#education .mk-edu-card h3", "#education .mk-edu-card__org", "#education .mk-edu-card p:not(.mk-edu-card__org)",
            "#achievements h2", "#achievements .mk-section-sub", "#achievements .mk-card h3", "#achievements .mk-card .gallery-content > p",
            "#contact h2", "#contact .mk-contact__intro"
        ].join(", ");

        mainEl.querySelectorAll(textSelector).forEach(function (el) {
            if (el.closest("#detail") || el.closest("form") || el.closest(".mk-modal")) return;
            if (el.parentElement && el.parentElement.closest("[data-owner-text]")) return;
            el.setAttribute("data-owner-text", "st-" + (textIdx++));
        });

        var imgIdx = 0;
        mainEl.querySelectorAll("img").forEach(function (img) {
            if (img.closest("#detail") || img.closest(".mk-modal")) return;
            img.setAttribute("data-owner-img", "si-" + (imgIdx++));
        });

        var linkIdx = 0;
        mainEl.querySelectorAll(".mk-hero__actions a, #projects .mk-card__actions a[target='_blank'], #contact .mk-contact__emails a, #contact .mk-socials a").forEach(function (a) {
            a.setAttribute("data-owner-link", "sl-" + (linkIdx++));
        });
    })();

    var dynamicCreatedKeys = [];

    function createDynamicProjectCard(item, key) {
        var isLive = item.kind === "live-project";
        var fig = document.createElement("figure");
        var hasImg1 = Boolean(item.image);
        var hasImg2 = Boolean(item.image2);
        fig.className = "gallery-col mk-card " + ((isLive || (hasImg1 && hasImg2)) ? "mk-card--project" : "mk-card--upcoming");
        if (!hasImg1 && !hasImg2) fig.classList.add("mk-card--no-photo");
        fig.setAttribute("data-key", key);
        if (item.id) fig.setAttribute("data-created-id", item.id);

        if (hasImg1 && hasImg2) {
            var gallery = document.createElement("div");
            gallery.className = "mk-card__gallery";
            gallery.setAttribute("aria-label", (item.title || "Project") + " screenshots");
            [
                { src: item.image, alt: item.alt || (item.title + " screenshot 1"), field: "image" },
                { src: item.image2, alt: item.alt2 || (item.title + " screenshot 2"), field: "image2" }
            ].forEach(function (shot) {
                var box = document.createElement("div");
                box.className = "mk-card__photo mk-card__photo--top owner-ctrl-wrap";
                var imgEl = document.createElement("img");
                imgEl.src = shot.src;
                imgEl.alt = shot.alt;
                imgEl.width = 1024;
                imgEl.height = 537;
                if (item.id) imgEl.setAttribute("data-created-img", item.id + ":" + shot.field);
                box.appendChild(imgEl);
                gallery.appendChild(box);
            });
            fig.appendChild(gallery);
        } else if (hasImg1 || hasImg2) {
            var fieldName = hasImg1 ? "image" : "image2";
            var singleSrc = hasImg1 ? item.image : item.image2;
            var singleAlt = hasImg1 ? (item.alt || (item.title + " preview")) : (item.alt2 || (item.title + " preview"));
            var photoWrap = document.createElement("div");
            photoWrap.className = "mk-card__photo mk-card__photo--top owner-ctrl-wrap";
            if (!isLive) {
                var ribbon = document.createElement("span");
                ribbon.className = "mk-upcoming-ribbon";
                var rDot = document.createElement("span");
                rDot.className = "mk-upcoming-dot";
                rDot.setAttribute("aria-hidden", "true");
                ribbon.appendChild(rDot);
                ribbon.appendChild(document.createTextNode(item.ribbon || "Upcoming"));
                photoWrap.appendChild(ribbon);
            }
            var img = document.createElement("img");
            img.src = singleSrc;
            img.alt = singleAlt;
            img.width = 800;
            img.height = 500;
            if (item.id) img.setAttribute("data-created-img", item.id + ":" + fieldName);
            photoWrap.appendChild(img);
            fig.appendChild(photoWrap);
        }

        var cap = document.createElement("figcaption");
        cap.className = "gallery-content";

        var label = document.createElement("span");
        label.className = isLive ? "mk-live-label" : "mk-upcoming-label";
        var lDot = document.createElement("span");
        lDot.className = isLive ? "mk-live-dot" : "mk-upcoming-dot";
        lDot.setAttribute("aria-hidden", "true");
        label.appendChild(lDot);
        label.appendChild(document.createTextNode(item.status || (isLive ? "Live Web App" : "In Development · Coming Soon")));
        if (item.id) label.setAttribute("data-created-text", item.id + ":status");
        cap.appendChild(label);

        var h3 = document.createElement("h3");
        h3.textContent = item.title || "Project";
        if (item.id) h3.setAttribute("data-created-text", item.id + ":title");
        cap.appendChild(h3);

        if (Array.isArray(item.tags) && item.tags.length) {
            var ul = document.createElement("ul");
            ul.className = "mk-tags";
            ul.setAttribute("aria-label", "Features and modules");
            item.tags.forEach(function (t) {
                var li = document.createElement("li");
                li.textContent = t;
                ul.appendChild(li);
            });
            cap.appendChild(ul);
        }

        if (item.summary) {
            var p = document.createElement("p");
            p.textContent = item.summary;
            if (item.id) p.setAttribute("data-created-text", item.id + ":summary");
            cap.appendChild(p);
        }

        var actions = document.createElement("div");
        actions.className = "mk-card__actions";
        if (item.liveUrl) {
            var liveLink = document.createElement("a");
            liveLink.className = "mk-link mk-link--solid";
            liveLink.href = item.liveUrl;
            liveLink.target = "_blank";
            liveLink.rel = "noopener noreferrer";
            liveLink.appendChild(document.createTextNode((isLive ? "Visit live site " : "Visit link ")));
            var liveIcon = document.createElement("i");
            liveIcon.className = "fas fa fa-arrow-right";
            liveIcon.setAttribute("aria-hidden", "true");
            liveLink.appendChild(liveIcon);
            if (item.id) liveLink.setAttribute("data-created-link", item.id + ":liveUrl");
            actions.appendChild(liveLink);
        }

        var detailLink = document.createElement("a");
        detailLink.className = "mk-link";
        detailLink.href = "#detail-" + key;
        detailLink.appendChild(document.createTextNode(isLive ? "View details " : "Preview details "));
        var detailIcon = document.createElement("i");
        detailIcon.className = "fas fa fa-arrow-right";
        detailIcon.setAttribute("aria-hidden", "true");
        detailLink.appendChild(detailIcon);
        actions.appendChild(detailLink);

        cap.appendChild(actions);
        fig.appendChild(cap);
        return fig;
    }

    function createDynamicAchievementCard(item, key) {
        var fig = document.createElement("figure");
        fig.className = "gallery-col mk-card" + (item.image ? "" : " mk-card--no-photo");
        fig.setAttribute("data-key", key);
        fig.setAttribute("data-created-id", item.id);

        if (item.image) {
            var photo = document.createElement("div");
            photo.className = "mk-card__photo mk-card__photo--top owner-ctrl-wrap";
            var img = document.createElement("img");
            img.src = item.image;
            img.alt = item.alt || item.title;
            img.width = 800;
            img.height = 500;
            img.setAttribute("data-created-img", item.id + ":image");
            photo.appendChild(img);
            fig.appendChild(photo);
        }

        var cap = document.createElement("figcaption");
        cap.className = "gallery-content";
        var h3 = document.createElement("h3");
        h3.textContent = item.title;
        h3.setAttribute("data-created-text", item.id + ":title");
        cap.appendChild(h3);

        var p = document.createElement("p");
        p.textContent = item.summary;
        p.setAttribute("data-created-text", item.id + ":summary");
        cap.appendChild(p);

        var a = document.createElement("a");
        a.className = "mk-link";
        a.href = "#detail-" + key;
        a.appendChild(document.createTextNode("View details "));
        var icon = document.createElement("i");
        icon.className = "fas fa fa-arrow-right";
        icon.setAttribute("aria-hidden", "true");
        a.appendChild(icon);
        cap.appendChild(a);

        fig.appendChild(cap);
        return fig;
    }

    function renderAllSiteState() {
        var state = readSiteState();

        /* 1. Reset static deletions then apply current deletedIds */
        document.querySelectorAll("[data-owner-item]").forEach(function (el) {
            var id = el.getAttribute("data-owner-item");
            var isDel = state.deletedIds.indexOf(id) !== -1;
            el.hidden = isDel;
            el.style.display = isDel ? "none" : "";
        });

        /* 2. Remove previously rendered dynamic items and stale DETAILS keys */
        document.querySelectorAll("[data-created-id]").forEach(function (el) { el.remove(); });
        dynamicCreatedKeys.forEach(function (k) { delete DETAILS[k]; });
        dynamicCreatedKeys = [];

        /* 3. Render owner-created items + config upcoming projects */
        var liveGrid = document.querySelector("#projects .mk-work__grid--projects");
        var upcomingGrid = document.getElementById("upcoming-projects-grid");
        var skillLevelsList = document.querySelector("#skills .mk-skill-levels");
        var skillChipsList = document.querySelector("#skills .mk-chips");
        var eduList = document.querySelector("#education .mk-edu-list");
        var achGrids = document.querySelectorAll("#achievements .mk-work__grid");
        var achAcademicGrid = achGrids[0] || null;
        var achArtsGrid = achGrids[1] || null;

        var configUpcoming = Array.isArray(window.PORTFOLIO_UPCOMING_PROJECTS) ? window.PORTFOLIO_UPCOMING_PROJECTS : [];
        var allItems = configUpcoming.map(function (c) {
            var copy = Object.assign({}, c);
            copy.kind = copy.kind || "upcoming-project";
            return copy;
        }).concat(state.createdItems);

        var upcomingCount = 0;

        allItems.forEach(function (item, idx) {
            if (!item || !item.kind) return;

            if (item.kind === "upcoming-project" || item.kind === "live-project") {
                if (!item.title) return;
                var key = item.key ? String(item.key) : slugifyProjectKey(item.title, idx);
                if (DETAILS[key]) key = key + "-" + (idx + 1);
                dynamicCreatedKeys.push(key);
                var isLive = item.kind === "live-project";
                DETAILS[key] = {
                    sectionId: "projects",
                    sectionLabel: "Projects",
                    title: item.title,
                    category: isLive ? "Live Web App" : "Upcoming Project",
                    timeline: item.timeline || item.status || (isLive ? "Live" : "In Development · Coming Soon"),
                    focus: item.focus || (Array.isArray(item.tags) && item.tags.length ? item.tags.join(" · ") : (isLive ? "Web Application" : "Upcoming Release")),
                    liveUrl: item.liveUrl || "",
                    summary: item.summary || "",
                    paragraphs: Array.isArray(item.paragraphs) && item.paragraphs.length ? item.paragraphs : (item.summary ? [item.summary] : []),
                    highlights: Array.isArray(item.highlights) ? item.highlights : [],
                    image: item.image || "",
                    alt: item.alt || (item.title + " preview"),
                    caption: item.caption || (item.title + " — Preview 1"),
                    image2: item.image2 || "",
                    alt2: item.alt2 || (item.title + " preview 2"),
                    caption2: item.caption2 || (item.title + " — Preview 2")
                };
                var card = createDynamicProjectCard(item, key);
                if (isLive && liveGrid) liveGrid.appendChild(card);
                else if (!isLive && upcomingGrid) {
                    upcomingGrid.appendChild(card);
                    upcomingCount++;
                }
            } else if (item.kind === "skill-bar" && skillLevelsList) {
                var pct = Math.max(0, Math.min(100, parseInt(item.pct, 10) || 0));
                var li = document.createElement("li");
                li.className = "mk-skill-level";
                li.setAttribute("data-created-id", item.id);
                var head = document.createElement("div");
                head.className = "mk-skill-level__head";
                var nameSpan = document.createElement("span");
                nameSpan.className = "mk-skill-level__name";
                nameSpan.textContent = item.name;
                nameSpan.setAttribute("data-created-text", item.id + ":name");
                var pctSpan = document.createElement("span");
                pctSpan.className = "mk-skill-level__pct";
                pctSpan.textContent = pct + "%";
                pctSpan.setAttribute("data-target", String(pct));
                pctSpan.setAttribute("data-created-text", item.id + ":pct");
                head.appendChild(nameSpan);
                head.appendChild(pctSpan);
                var track = document.createElement("div");
                track.className = "mk-skill-level__track";
                track.setAttribute("role", "progressbar");
                track.setAttribute("aria-label", item.name + " proficiency");
                track.setAttribute("aria-valuemin", "0");
                track.setAttribute("aria-valuemax", "100");
                track.setAttribute("aria-valuenow", String(pct));
                var fill = document.createElement("span");
                fill.className = "mk-skill-level__fill";
                fill.style.setProperty("--level", pct + "%");
                track.appendChild(fill);
                li.appendChild(head);
                li.appendChild(track);
                skillLevelsList.appendChild(li);
            } else if (item.kind === "skill-chip" && skillChipsList) {
                var chip = document.createElement("li");
                chip.textContent = item.name;
                chip.setAttribute("data-created-id", item.id);
                chip.setAttribute("data-created-text", item.id + ":name");
                skillChipsList.appendChild(chip);
            } else if (item.kind === "education" && eduList) {
                var art = document.createElement("article");
                art.className = "mk-edu-card";
                art.setAttribute("data-created-id", item.id);
                var meta = document.createElement("div");
                meta.className = "mk-edu-card__meta";
                var catSpan = document.createElement("span");
                catSpan.textContent = item.category || "Education";
                catSpan.setAttribute("data-created-text", item.id + ":category");
                var timeSpan = document.createElement("span");
                timeSpan.textContent = item.timeline || "2026";
                timeSpan.setAttribute("data-created-text", item.id + ":timeline");
                meta.appendChild(catSpan);
                meta.appendChild(timeSpan);
                var eh3 = document.createElement("h3");
                eh3.textContent = item.title;
                eh3.setAttribute("data-created-text", item.id + ":title");
                var orgP = document.createElement("p");
                orgP.className = "mk-edu-card__org";
                orgP.textContent = item.org;
                orgP.setAttribute("data-created-text", item.id + ":org");
                var descP = document.createElement("p");
                descP.textContent = item.desc;
                descP.setAttribute("data-created-text", item.id + ":desc");
                art.appendChild(meta);
                art.appendChild(eh3);
                art.appendChild(orgP);
                art.appendChild(descP);
                eduList.appendChild(art);
            } else if ((item.kind === "achievement-academic" || item.kind === "achievement-arts")) {
                var targetAchGrid = item.kind === "achievement-arts" ? achArtsGrid : achAcademicGrid;
                if (!targetAchGrid || !item.title) return;
                var aKey = slugifyProjectKey(item.title, idx);
                if (DETAILS[aKey]) aKey = aKey + "-" + (idx + 1);
                dynamicCreatedKeys.push(aKey);
                DETAILS[aKey] = {
                    sectionId: "achievements",
                    sectionLabel: "Achievements",
                    title: item.title,
                    category: item.kind === "achievement-arts" ? "Stage & Music" : "Academic & Leadership",
                    timeline: "2026",
                    focus: item.title,
                    summary: item.summary,
                    paragraphs: [item.summary],
                    highlights: [],
                    image: item.image || "",
                    alt: item.alt || item.title,
                    caption: item.title
                };
                targetAchGrid.appendChild(createDynamicAchievementCard(item, aKey));
            }
        });

        if (upcomingGrid) upcomingGrid.hidden = upcomingCount === 0;

        /* 4. Apply static text, image, and link edits */
        Object.keys(state.textEdits).forEach(function (tid) {
            var el = document.querySelector('[data-owner-text="' + tid + '"]');
            if (el) {
                setEditableTextValue(el, state.textEdits[tid]);
                if (el.classList.contains("mk-skill-level__pct")) syncSkillBarFromPctEl(el);
            }
        });
        Object.keys(state.imageEdits).forEach(function (iid) {
            var img = document.querySelector('[data-owner-img="' + iid + '"]');
            var patch = state.imageEdits[iid];
            if (img && patch) {
                if (patch.src) img.src = patch.src;
                if (typeof patch.alt === "string") img.alt = patch.alt;
            }
        });
        Object.keys(state.linkEdits).forEach(function (lid) {
            var a = document.querySelector('[data-owner-link="' + lid + '"]');
            var patch = state.linkEdits[lid];
            if (a && patch) {
                if (patch.href) a.setAttribute("href", patch.href);
                if (patch.text && !a.querySelector("i") && a.children.length === 0) a.textContent = patch.text;
                else if (patch.text && a.childNodes.length && a.childNodes[0].nodeType === 3) a.childNodes[0].nodeValue = patch.text + " ";
            }
        });

        syncOwnerControls();
    }

    var ownerToolbar = document.getElementById("owner-toolbar");
    var ownerEditToggle = document.getElementById("owner-edit-toggle");
    var upcomingAddWrap = document.getElementById("upcoming-add-wrap");

    function injectDeleteButton(target, cls, onClick) {
        if (!target || target.querySelector(":scope > ." + cls)) return;
        target.classList.add("owner-ctrl-wrap");
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "owner-del-btn " + cls;
        btn.textContent = "Delete";
        btn.setAttribute("aria-label", "Delete item");
        btn.addEventListener("click", function (ev) {
            ev.preventDefault();
            ev.stopPropagation();
            onClick();
        });
        target.appendChild(btn);
    }

    function syncOwnerControls() {
        var authed = isOwnerAuthenticated();
        var editOn = isOwnerEditMode();
        body.classList.toggle("is-owner-authed", authed);
        body.classList.toggle("is-owner-editing", editOn);

        if (ownerToolbar) ownerToolbar.hidden = !authed;
        if (upcomingAddWrap) upcomingAddWrap.hidden = !authed;
        if (ownerEditToggle) {
            ownerEditToggle.classList.toggle("is-active", editOn);
            ownerEditToggle.setAttribute("aria-pressed", editOn ? "true" : "false");
            ownerEditToggle.textContent = editOn ? "Edit Mode: ON" : "Edit Mode: OFF";
        }

        /* Clean old dynamic owner buttons before re-syncing */
        document.querySelectorAll(".owner-del-btn, .owner-img-btn, .owner-link-btn").forEach(function (b) { b.remove(); });

        document.querySelectorAll("[data-owner-text], [data-created-text]").forEach(function (el) {
            if (editOn) el.setAttribute("contenteditable", "true");
            else el.removeAttribute("contenteditable");
        });

        if (!editOn) return;

        /* Attach Delete buttons to static items */
        document.querySelectorAll("[data-owner-item]").forEach(function (el) {
            var oid = el.getAttribute("data-owner-item");
            var cls = "owner-del-btn--float";
            if (el.classList.contains("mk-skill-level")) cls = "owner-skill-del";
            else if (el.matches("#skills .mk-chips li")) cls = "owner-chip-del";
            else if (el.matches("#contact .mk-socials a")) cls = "owner-social-del";

            injectDeleteButton(el, cls, function () {
                var st = readSiteState();
                if (st.deletedIds.indexOf(oid) === -1) st.deletedIds.push(oid);
                writeSiteState(st);
                renderAllSiteState();
            });
        });

        /* Attach Delete buttons to owner-created items */
        document.querySelectorAll("[data-created-id]").forEach(function (el) {
            var cid = el.getAttribute("data-created-id");
            var cls = "owner-del-btn--float";
            if (el.classList.contains("mk-skill-level")) cls = "owner-skill-del";
            else if (el.matches("#skills .mk-chips li")) cls = "owner-chip-del";

            injectDeleteButton(el, cls, function () {
                var st = readSiteState();
                st.createdItems = st.createdItems.filter(function (x) { return x.id !== cid; });
                writeSiteState(st);
                renderAllSiteState();
            });
        });

        /* Attach Edit Image buttons */
        document.querySelectorAll("[data-owner-img], [data-created-img]").forEach(function (img) {
            var parent = img.parentElement;
            if (!parent || parent.querySelector(":scope > .owner-img-btn")) return;
            parent.classList.add("owner-ctrl-wrap");
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "owner-img-btn owner-img-btn--float";
            btn.textContent = "Edit Image";
            btn.addEventListener("click", function (ev) {
                ev.preventDefault();
                ev.stopPropagation();
                openAssetEditor("image", img);
            });
            parent.appendChild(btn);
        });

        /* Attach Edit Link buttons */
        document.querySelectorAll("[data-owner-link], [data-created-link]").forEach(function (a) {
            var parent = a.parentElement;
            if (!parent) return;
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "owner-link-btn";
            btn.textContent = "Edit Link";
            btn.addEventListener("click", function (ev) {
                ev.preventDefault();
                ev.stopPropagation();
                openAssetEditor("link", a);
            });
            a.insertAdjacentElement("afterend", btn);
        });
    }

    /* Save inline text edits on blur */
    document.addEventListener("focusout", function (e) {
        if (!isOwnerEditMode()) return;
        var el = e.target.closest ? e.target.closest("[data-owner-text], [data-created-text]") : null;
        if (!el) return;
        var val = getEditableTextValue(el);
        var state = readSiteState();

        var stId = el.getAttribute("data-owner-text");
        if (stId) {
            state.textEdits[stId] = val;
            writeSiteState(state);
            if (el.classList.contains("mk-skill-level__pct")) syncSkillBarFromPctEl(el);
            return;
        }

        var crKey = el.getAttribute("data-created-text");
        if (crKey) {
            var parts = crKey.split(":");
            var cid = parts[0], field = parts[1];
            state.createdItems.forEach(function (item) {
                if (item.id !== cid) return;
                if (field === "pct") {
                    item.pct = Math.max(0, Math.min(100, parseInt(val.replace(/[^0-9]/g, ""), 10) || 0));
                    el.textContent = item.pct + "%";
                    syncSkillBarFromPctEl(el);
                } else {
                    item[field] = val;
                    if (field === "summary") item.paragraphs = val.split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
                }
            });
            writeSiteState(state);
        }
    });

    /* ---- Owner Login, Create Anything & Edit Asset Modal ---- */
    var ownerModal = document.getElementById("owner-project-modal");
    var openAddLink = document.getElementById("open-add-project-link");
    var ownerLoginForm = document.getElementById("owner-login-form");
    var ownerWorkspace = document.getElementById("owner-workspace");
    var ownerAddProjectForm = document.getElementById("owner-add-project-form");
    var ownerAddSkillForm = document.getElementById("owner-add-skill-form");
    var ownerAddEduForm = document.getElementById("owner-add-edu-form");
    var ownerAddAchForm = document.getElementById("owner-add-ach-form");
    var ownerEditAssetForm = document.getElementById("owner-edit-asset-form");
    var ownerLogoutBtn = document.getElementById("owner-logout-btn");
    var ownerToolbarLogout = document.getElementById("owner-toolbar-logout");
    var ownerResetBtn = document.getElementById("owner-reset-btn");
    var ownerModalTitle = document.getElementById("owner-modal-title");
    var ownerModalEyebrow = document.getElementById("owner-modal-eyebrow");
    var ownerLoginError = document.getElementById("owner-login-error");
    var ownerProjectError = document.getElementById("owner-project-error");
    var ownerSkillError = document.getElementById("owner-skill-error");
    var ownerEduError = document.getElementById("owner-edu-error");
    var ownerAchError = document.getElementById("owner-ach-error");
    var ownerAssetError = document.getElementById("owner-asset-error");
    var upFilesInput = document.getElementById("up-image-files");
    var upUrlsInput = document.getElementById("up-image-urls");
    var upPreviewsBox = document.getElementById("up-image-previews");
    var pendingFileImages = [];
    var modalOpener = null;
    var activeCreateTab = "project";
    var activeAssetEdit = null;

    function switchCreateTab(tabName) {
        activeCreateTab = tabName || "project";
        document.querySelectorAll("[data-create-tab]").forEach(function (btn) {
            var on = btn.getAttribute("data-create-tab") === activeCreateTab;
            btn.classList.toggle("is-active", on);
            btn.setAttribute("aria-selected", on ? "true" : "false");
        });
        if (ownerAddProjectForm) ownerAddProjectForm.hidden = activeCreateTab !== "project";
        if (ownerAddSkillForm) ownerAddSkillForm.hidden = activeCreateTab !== "skill";
        if (ownerAddEduForm) ownerAddEduForm.hidden = activeCreateTab !== "education";
        if (ownerAddAchForm) ownerAddAchForm.hidden = activeCreateTab !== "achievement";
    }

    function syncOwnerModalView(mode) {
        var authed = isOwnerAuthenticated();
        if (ownerLoginForm) {
            ownerLoginForm.hidden = authed;
            if (!authed) ownerLoginForm.reset();
        }
        if (ownerLogoutBtn) ownerLogoutBtn.hidden = !authed;
        if (ownerLoginError) { ownerLoginError.hidden = true; ownerLoginError.textContent = ""; }

        if (!authed) {
            if (ownerWorkspace) ownerWorkspace.hidden = true;
            if (ownerEditAssetForm) ownerEditAssetForm.hidden = true;
            if (ownerModalEyebrow) ownerModalEyebrow.textContent = "Owner Access";
            if (ownerModalTitle) ownerModalTitle.textContent = "Owner Sign In";
            return;
        }

        if (mode === "asset" && activeAssetEdit) {
            if (ownerWorkspace) ownerWorkspace.hidden = true;
            if (ownerEditAssetForm) ownerEditAssetForm.hidden = false;
            if (ownerModalEyebrow) ownerModalEyebrow.textContent = "Edit Website Element";
            if (ownerModalTitle) ownerModalTitle.textContent = activeAssetEdit.type === "image" ? "Replace Image" : "Edit Link";
        } else {
            if (ownerEditAssetForm) ownerEditAssetForm.hidden = true;
            if (ownerWorkspace) ownerWorkspace.hidden = false;
            if (ownerModalEyebrow) ownerModalEyebrow.textContent = "Owner Workspace";
            if (ownerModalTitle) ownerModalTitle.textContent = "Create or Manage Content";
            switchCreateTab(activeCreateTab);
        }
    }

    function openOwnerModal(trigger, tabName) {
        if (!ownerModal) return;
        modalOpener = trigger || document.activeElement;
        if (tabName) activeCreateTab = tabName;
        activeAssetEdit = null;
        syncOwnerModalView();
        ownerModal.hidden = false;
        var focusTarget = isOwnerAuthenticated()
            ? ownerModal.querySelector("#owner-workspace form:not([hidden]) input, #owner-workspace form:not([hidden]) textarea")
            : document.getElementById("owner-email");
        if (focusTarget) setTimeout(function () { focusTarget.focus(); }, 20);
    }

    function openAssetEditor(type, targetEl) {
        if (!ownerModal || !isOwnerAuthenticated()) return;
        modalOpener = targetEl;
        activeAssetEdit = { type: type, el: targetEl };
        var urlInput = document.getElementById("asset-url");
        var fileInput = document.getElementById("asset-file");
        var textInput = document.getElementById("asset-text");
        var urlLabel = document.getElementById("asset-url-label");
        var textLabel = document.getElementById("asset-text-label");
        var fileWrap = document.getElementById("asset-file-wrap");
        var hint = document.getElementById("owner-asset-hint");
        if (ownerAssetError) { ownerAssetError.hidden = true; ownerAssetError.textContent = ""; }
        if (fileInput) fileInput.value = "";

        if (type === "image") {
            if (hint) hint.textContent = "Upload a new image file or enter an image URL/filename.";
            if (urlLabel) urlLabel.textContent = "Image URL / Filename";
            if (textLabel) textLabel.textContent = "Image Alt Description";
            if (fileWrap) fileWrap.hidden = false;
            if (urlInput) urlInput.value = targetEl.getAttribute("src") || "";
            if (textInput) textInput.value = targetEl.getAttribute("alt") || "";
        } else {
            if (hint) hint.textContent = "Update the destination URL and visible label for this link.";
            if (urlLabel) urlLabel.textContent = "Destination URL (https://... or mailto:...)";
            if (textLabel) textLabel.textContent = "Link Text";
            if (fileWrap) fileWrap.hidden = true;
            if (urlInput) urlInput.value = targetEl.getAttribute("href") || "";
            if (textInput) textInput.value = targetEl.textContent.trim();
        }
        syncOwnerModalView("asset");
        ownerModal.hidden = false;
        if (urlInput) setTimeout(function () { urlInput.focus(); }, 20);
    }

    function closeOwnerModal() {
        if (!ownerModal || ownerModal.hidden) return;
        ownerModal.hidden = true;
        activeAssetEdit = null;
        if (modalOpener && modalOpener.focus) modalOpener.focus({ preventScroll: true });
        modalOpener = null;
    }

    function readFileAsCompressedDataUrl(file) {
        return new Promise(function (resolve) {
            var reader = new FileReader();
            reader.onerror = function () { resolve(""); };
            reader.onload = function () {
                var dataUrl = String(reader.result || "");
                if (!dataUrl || file.size <= 350000) {
                    resolve(dataUrl);
                    return;
                }
                var img = new Image();
                img.onload = function () {
                    var maxW = 1200;
                    var scale = img.width > maxW ? (maxW / img.width) : 1;
                    var canvas = document.createElement("canvas");
                    canvas.width = Math.round(img.width * scale);
                    canvas.height = Math.round(img.height * scale);
                    var ctx = canvas.getContext("2d");
                    if (ctx) {
                        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                        resolve(canvas.toDataURL("image/jpeg", 0.84));
                    } else {
                        resolve(dataUrl);
                    }
                };
                img.onerror = function () { resolve(dataUrl); };
                img.src = dataUrl;
            };
            reader.readAsDataURL(file);
        });
    }

    function getMergedProjectImages() {
        var urls = upUrlsInput && upUrlsInput.value
            ? upUrlsInput.value.split(",").map(function (s) { return s.trim(); }).filter(Boolean)
            : [];
        return pendingFileImages.concat(urls).slice(0, 2);
    }

    function renderImagePreviews() {
        if (!upPreviewsBox) return;
        var imgs = getMergedProjectImages();
        upPreviewsBox.innerHTML = "";
        if (!imgs.length) {
            upPreviewsBox.hidden = true;
            return;
        }
        imgs.forEach(function (src, i) {
            var wrap = document.createElement("div");
            wrap.className = "mk-modal__preview-item";
            var img = document.createElement("img");
            img.src = src;
            img.alt = "Selected project image " + (i + 1);
            wrap.appendChild(img);
            upPreviewsBox.appendChild(wrap);
        });
        upPreviewsBox.hidden = false;
    }

    function performOwnerLogout() {
        setOwnerAuthenticated(false);
        closeOwnerModal();
        syncOwnerControls();
    }

    if (openAddLink) {
        openAddLink.addEventListener("click", function (e) {
            e.preventDefault();
            var kindSel = document.getElementById("up-kind");
            var stInput = document.getElementById("up-status");
            if (kindSel) kindSel.value = "upcoming-project";
            if (stInput) stInput.value = "In Development · Coming Soon";
            openOwnerModal(openAddLink, "project");
        });
    }
    document.querySelectorAll("[data-create-tab]").forEach(function (btn) {
        btn.addEventListener("click", function () {
            switchCreateTab(btn.getAttribute("data-create-tab"));
        });
    });
    document.querySelectorAll("[data-owner-create]").forEach(function (btn) {
        btn.addEventListener("click", function () {
            openOwnerModal(btn, btn.getAttribute("data-owner-create"));
        });
    });
    if (ownerEditToggle) {
        ownerEditToggle.addEventListener("click", function () {
            setOwnerEditMode(!isOwnerEditMode());
            syncOwnerControls();
        });
    }
    if (ownerResetBtn) {
        ownerResetBtn.addEventListener("click", function () {
            if (!window.confirm("Reset all owner edits, creations, and deletions back to the original website?")) return;
            try {
                localStorage.removeItem(SITE_STATE_KEY);
                localStorage.removeItem(LEGACY_UPCOMING_KEY);
            } catch (_) {}
            location.reload();
        });
    }
    if (ownerLogoutBtn) ownerLogoutBtn.addEventListener("click", performOwnerLogout);
    if (ownerToolbarLogout) ownerToolbarLogout.addEventListener("click", performOwnerLogout);

    var skKindSel = document.getElementById("sk-kind");
    var skPctWrap = document.getElementById("sk-pct-wrap");
    if (skKindSel && skPctWrap) {
        skKindSel.addEventListener("change", function () {
            skPctWrap.hidden = skKindSel.value !== "skill-bar";
        });
    }
    var upKindSel = document.getElementById("up-kind");
    if (upKindSel) {
        upKindSel.addEventListener("change", function () {
            var stInput = document.getElementById("up-status");
            if (!stInput) return;
            if (upKindSel.value === "live-project" && stInput.value === "In Development · Coming Soon") {
                stInput.value = "Live Web App";
            } else if (upKindSel.value === "upcoming-project" && stInput.value === "Live Web App") {
                stInput.value = "In Development · Coming Soon";
            }
        });
    }
    if (ownerModal) {
        ownerModal.querySelectorAll("[data-modal-close]").forEach(function (btn) {
            btn.addEventListener("click", closeOwnerModal);
        });
    }
    if (upFilesInput) {
        upFilesInput.addEventListener("change", function () {
            var files = Array.prototype.slice.call(upFilesInput.files || [], 0, 2);
            if (!files.length) {
                pendingFileImages = [];
                renderImagePreviews();
                return;
            }
            Promise.all(files.map(readFileAsCompressedDataUrl)).then(function (results) {
                pendingFileImages = results.filter(Boolean);
                renderImagePreviews();
            });
        });
    }
    if (upUrlsInput) upUrlsInput.addEventListener("input", renderImagePreviews);

    if (ownerLoginForm) {
        ownerLoginForm.addEventListener("submit", function (e) {
            e.preventDefault();
            var emailEl = document.getElementById("owner-email");
            var passEl = document.getElementById("owner-password");
            var email = emailEl ? emailEl.value.trim().toLowerCase() : "";
            var pass = passEl ? passEl.value : "";

            if (email === OWNER_EMAIL && sha256Hex(pass) === OWNER_PASS_HASH) {
                setOwnerAuthenticated(true);
                if (emailEl) emailEl.value = "";
                if (passEl) passEl.value = "";
                syncOwnerModalView();
                syncOwnerControls();
                var firstInput = ownerWorkspace ? ownerWorkspace.querySelector("form:not([hidden]) input") : null;
                if (firstInput) firstInput.focus();
            } else if (ownerLoginError) {
                ownerLoginError.textContent = "Invalid email or password.";
                ownerLoginError.hidden = false;
                if (passEl) { passEl.value = ""; passEl.focus(); }
            }
        });
    }

    if (ownerAddProjectForm) {
        ownerAddProjectForm.addEventListener("submit", function (e) {
            e.preventDefault();
            if (!isOwnerAuthenticated()) { syncOwnerModalView(); return; }
            if (ownerProjectError) { ownerProjectError.hidden = true; ownerProjectError.textContent = ""; }

            var kindEl = document.getElementById("up-kind");
            var titleEl = document.getElementById("up-title");
            var statusEl = document.getElementById("up-status");
            var tagsEl = document.getElementById("up-tags");
            var infoEl = document.getElementById("up-info");
            var linkEl = document.getElementById("up-link");

            var kind = kindEl ? kindEl.value : "upcoming-project";
            var title = titleEl ? titleEl.value.trim() : "";
            var status = statusEl && statusEl.value.trim()
                ? statusEl.value.trim()
                : (kind === "live-project" ? "Live Web App" : "In Development · Coming Soon");
            var tags = tagsEl && tagsEl.value.trim()
                ? tagsEl.value.split(",").map(function (s) { return s.trim(); }).filter(Boolean)
                : [];
            var info = infoEl ? infoEl.value.trim() : "";
            var liveUrl = linkEl ? linkEl.value.trim() : "";

            if (!title || !info) {
                if (ownerProjectError) {
                    ownerProjectError.textContent = "Please provide both a project title and project info.";
                    ownerProjectError.hidden = false;
                }
                if (!title && titleEl) titleEl.focus();
                else if (!info && infoEl) infoEl.focus();
                return;
            }
            if (liveUrl && !/^https?:\/\//i.test(liveUrl)) {
                if (ownerProjectError) {
                    ownerProjectError.textContent = "Please enter a valid URL starting with http:// or https://.";
                    ownerProjectError.hidden = false;
                }
                if (linkEl) linkEl.focus();
                return;
            }

            var imgs = getMergedProjectImages();
            var newItem = {
                id: "c-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
                kind: kind,
                key: slugifyProjectKey(title, Date.now()),
                title: title,
                status: status,
                ribbon: kind === "live-project" ? "Live" : "Upcoming",
                tags: tags,
                summary: info,
                paragraphs: info.split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean),
                highlights: ["Status: " + status],
                liveUrl: liveUrl,
                image: imgs[0] || "",
                image2: imgs[1] || "",
                alt: imgs[0] ? (title + " preview image 1") : "",
                alt2: imgs[1] ? (title + " preview image 2") : "",
                caption: title + " — Preview 1",
                caption2: title + " — Preview 2"
            };

            var state = readSiteState();
            state.createdItems.push(newItem);
            if (!writeSiteState(state)) {
                if (ownerProjectError) {
                    ownerProjectError.textContent = "Could not save because browser storage is full. Try smaller images or image URLs.";
                    ownerProjectError.hidden = false;
                }
                return;
            }

            renderAllSiteState();
            ownerAddProjectForm.reset();
            if (statusEl) statusEl.value = "In Development · Coming Soon";
            pendingFileImages = [];
            renderImagePreviews();
            closeOwnerModal();
            show("projects", false);
        });
    }

    if (ownerAddSkillForm) {
        ownerAddSkillForm.addEventListener("submit", function (e) {
            e.preventDefault();
            if (!isOwnerAuthenticated()) { syncOwnerModalView(); return; }
            if (ownerSkillError) { ownerSkillError.hidden = true; ownerSkillError.textContent = ""; }
            var kindEl = document.getElementById("sk-kind");
            var nameEl = document.getElementById("sk-name");
            var pctEl = document.getElementById("sk-pct");
            var name = nameEl ? nameEl.value.trim() : "";
            if (!name) {
                if (ownerSkillError) { ownerSkillError.textContent = "Please enter a skill name."; ownerSkillError.hidden = false; }
                return;
            }
            var state = readSiteState();
            state.createdItems.push({
                id: "c-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
                kind: kindEl ? kindEl.value : "skill-bar",
                name: name,
                pct: pctEl ? Math.max(0, Math.min(100, parseInt(pctEl.value, 10) || 0)) : 50
            });
            writeSiteState(state);
            renderAllSiteState();
            ownerAddSkillForm.reset();
            if (skPctWrap) skPctWrap.hidden = false;
            closeOwnerModal();
            show("skills", false);
        });
    }

    if (ownerAddEduForm) {
        ownerAddEduForm.addEventListener("submit", function (e) {
            e.preventDefault();
            if (!isOwnerAuthenticated()) { syncOwnerModalView(); return; }
            if (ownerEduError) { ownerEduError.hidden = true; ownerEduError.textContent = ""; }
            var title = (document.getElementById("ed-title") || {}).value || "";
            var org = (document.getElementById("ed-org") || {}).value || "";
            var cat = (document.getElementById("ed-category") || {}).value || "";
            var time = (document.getElementById("ed-timeline") || {}).value || "";
            var desc = (document.getElementById("ed-desc") || {}).value || "";
            if (!title.trim() || !org.trim() || !desc.trim()) {
                if (ownerEduError) { ownerEduError.textContent = "Please fill in title, institution, and description."; ownerEduError.hidden = false; }
                return;
            }
            var state = readSiteState();
            state.createdItems.push({
                id: "c-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
                kind: "education",
                title: title.trim(),
                org: org.trim(),
                category: cat.trim() || "Education",
                timeline: time.trim() || "2026",
                desc: desc.trim()
            });
            writeSiteState(state);
            renderAllSiteState();
            ownerAddEduForm.reset();
            closeOwnerModal();
            show("education", false);
        });
    }

    if (ownerAddAchForm) {
        ownerAddAchForm.addEventListener("submit", function (e) {
            e.preventDefault();
            if (!isOwnerAuthenticated()) { syncOwnerModalView(); return; }
            if (ownerAchError) { ownerAchError.hidden = true; ownerAchError.textContent = ""; }
            var group = (document.getElementById("ac-group") || {}).value || "achievement-academic";
            var title = ((document.getElementById("ac-title") || {}).value || "").trim();
            var summary = ((document.getElementById("ac-summary") || {}).value || "").trim();
            var urlImg = ((document.getElementById("ac-image-url") || {}).value || "").trim();
            var fileEl = document.getElementById("ac-image-file");
            if (!title || !summary) {
                if (ownerAchError) { ownerAchError.textContent = "Please provide both title and summary."; ownerAchError.hidden = false; }
                return;
            }
            var filePromise = (fileEl && fileEl.files && fileEl.files[0])
                ? readFileAsCompressedDataUrl(fileEl.files[0])
                : Promise.resolve("");

            filePromise.then(function (dataUrl) {
                var state = readSiteState();
                state.createdItems.push({
                    id: "c-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
                    kind: group,
                    title: title,
                    summary: summary,
                    image: dataUrl || urlImg || "",
                    alt: title
                });
                if (!writeSiteState(state)) {
                    if (ownerAchError) { ownerAchError.textContent = "Storage full—try a smaller image."; ownerAchError.hidden = false; }
                    return;
                }
                renderAllSiteState();
                ownerAddAchForm.reset();
                closeOwnerModal();
                show("achievements", false);
            });
        });
    }

    if (ownerEditAssetForm) {
        var assetCancelBtn = document.getElementById("owner-asset-cancel");
        if (assetCancelBtn) {
            assetCancelBtn.addEventListener("click", function () {
                activeAssetEdit = null;
                syncOwnerModalView();
            });
        }
        ownerEditAssetForm.addEventListener("submit", function (e) {
            e.preventDefault();
            if (!isOwnerAuthenticated() || !activeAssetEdit) return;
            var urlInput = document.getElementById("asset-url");
            var fileInput = document.getElementById("asset-file");
            var textInput = document.getElementById("asset-text");
            var urlVal = urlInput ? urlInput.value.trim() : "";
            var textVal = textInput ? textInput.value.trim() : "";

            if (activeAssetEdit.type === "image") {
                var filePromise = (fileInput && fileInput.files && fileInput.files[0])
                    ? readFileAsCompressedDataUrl(fileInput.files[0])
                    : Promise.resolve("");
                filePromise.then(function (dataUrl) {
                    var finalSrc = dataUrl || urlVal;
                    if (!finalSrc) {
                        if (ownerAssetError) { ownerAssetError.textContent = "Provide an image file or URL."; ownerAssetError.hidden = false; }
                        return;
                    }
                    var imgEl = activeAssetEdit.el;
                    var state = readSiteState();
                    var stImgId = imgEl.getAttribute("data-owner-img");
                    var crImgKey = imgEl.getAttribute("data-created-img");
                    if (stImgId) {
                        state.imageEdits[stImgId] = { src: finalSrc, alt: textVal };
                    } else if (crImgKey) {
                        var parts = crImgKey.split(":");
                        state.createdItems.forEach(function (it) {
                            if (it.id === parts[0]) {
                                it[parts[1]] = finalSrc;
                                it[parts[1] === "image2" ? "alt2" : "alt"] = textVal;
                            }
                        });
                    }
                    if (!writeSiteState(state)) {
                        if (ownerAssetError) { ownerAssetError.textContent = "Storage full—try a smaller image."; ownerAssetError.hidden = false; }
                        return;
                    }
                    renderAllSiteState();
                    closeOwnerModal();
                });
            } else {
                var linkEl = activeAssetEdit.el;
                var state = readSiteState();
                var stLinkId = linkEl.getAttribute("data-owner-link");
                var crLinkKey = linkEl.getAttribute("data-created-link");
                if (stLinkId) {
                    state.linkEdits[stLinkId] = { href: urlVal || "#", text: textVal };
                } else if (crLinkKey) {
                    var lParts = crLinkKey.split(":");
                    state.createdItems.forEach(function (it) {
                        if (it.id === lParts[0]) it[lParts[1]] = urlVal;
                    });
                }
                writeSiteState(state);
                renderAllSiteState();
                closeOwnerModal();
            }
        });
    }

    /* Hidden Owner Login triggers across the entire website:
       1. Alt + Shift + O anywhere on the page
       2. Shift + Click or Triple-Click on the PY brand mark
       3. #owner-login URL hash */
    document.addEventListener("keydown", function (e) {
        if (e.altKey && e.shiftKey && String(e.key || "").toLowerCase() === "o") {
            e.preventDefault();
            openOwnerModal(document.activeElement);
        }
    });
    var brandMark = document.querySelector(".mk-bar__brand");
    if (brandMark) {
        brandMark.addEventListener("click", function (e) {
            if (e.shiftKey || e.detail === 3) {
                e.preventDefault();
                e.stopPropagation();
                openOwnerModal(brandMark);
            }
        });
    }

    renderAllSiteState();

    function resolveHash(hash) {
        var id = (hash || "").replace(/^#/, "");
        if (!id) return null;
        if (id.indexOf("detail-") === 0) {
            var key = id.slice("detail-".length);
            if (fillDetail(key)) return "detail";
            return null;
        }
        return isPanel(id) ? id : null;
    }

    document.addEventListener("click", function (e) {
        var interactive = e.target.closest ? e.target.closest("a, button, .mk-card[data-key], .mk-skill-card, .mk-edu-card") : null;
        if (interactive && !interactive.closest("#mk-sound-toggle") && !interactive.closest("#mk-theme-toggle")) {
            playThemeClickSound();
        }
        var t = e.target.closest ? e.target.closest("a[href^='#']") : null;
        if (t) {
            if (isOwnerEditMode() && e.target.closest("[data-owner-text], [data-created-text]") && !t.classList.contains("mk-link")) {
                e.preventDefault();
                return;
            }
            var href = t.getAttribute("href");
            if (href === "#owner-login") {
                e.preventDefault();
                openOwnerModal(t);
                return;
            }
            if (href === "#") { if (t.closest(".mk-bar__brand")) { e.preventDefault(); hide(true); window.scrollTo(0, 0); } return; }
            var targetPanel = resolveHash(href);
            if (targetPanel) {
                e.preventDefault(); opener = t;
                var sourceCard = t.closest ? t.closest(".mk-card") : null;
                if (targetPanel === "detail" && sourceCard && !(reduceMotionMedia && reduceMotionMedia.matches)) {
                    sourceCard.classList.add("is-folio-focus");
                    setTimeout(function () {
                        sourceCard.classList.remove("is-folio-focus");
                        history.pushState(null, "", href); show(targetPanel, true);
                    }, 340);
                    return;
                }
                history.pushState(null, "", href); show(targetPanel, true); return;
            }
        }
        var card = e.target.closest ? e.target.closest("#projects .mk-card[data-key], #achievements .mk-card[data-key]") : null;
        if (card && !e.target.closest("a, button, input, textarea, select")) {
            if (isOwnerEditMode() && e.target.closest("[data-owner-text], [data-created-text]")) return;
            var selected = window.getSelection ? window.getSelection().toString() : "";
            if (selected) return;
            var cardHref = "#detail-" + card.getAttribute("data-key");
            var cardPanel = resolveHash(cardHref);
            if (cardPanel) {
                e.preventDefault();
                opener = card.querySelector("a.mk-link") || card;
                if (!(reduceMotionMedia && reduceMotionMedia.matches)) {
                    card.classList.add("is-folio-focus");
                    setTimeout(function () {
                        card.classList.remove("is-folio-focus");
                        history.pushState(null, "", cardHref);
                        show(cardPanel, true);
                    }, 340);
                    return;
                }
                history.pushState(null, "", cardHref);
                show(cardPanel, true);
                return;
            }
        }
        /* a click on the dimmed table beside a tray closes it */
        if (body.classList.contains("is-article-visible") && !e.target.closest(".mk-panel") && !e.target.closest(".mk-bar") && !e.target.closest("#owner-project-modal") && !e.target.closest("#owner-toolbar")) hide(true);
    });
    panels.forEach(function (p) {
        p.querySelectorAll(".close").forEach(function (c) { c.addEventListener("click", function () { hide(true); }); });
    });
    window.addEventListener("keyup", function (e) {
        if (e.key === "Escape" || e.keyCode === 27) {
            if (ownerModal && !ownerModal.hidden) { closeOwnerModal(); return; }
            hide(true);
        }
    });
    window.addEventListener("hashchange", function () {
        var h = location.hash;
        if (h === "#owner-login") {
            history.replaceState(null, "", location.pathname + location.search);
            openOwnerModal(document.activeElement);
            return;
        }
        if (h === "" || h === "#") hide(false);
        else {
            var targetPanel = resolveHash(h);
            if (targetPanel) show(targetPanel, false);
        }
    });
    window.addEventListener("load", function () {
        var h = location.hash;
        if (h === "#owner-login") {
            history.replaceState(null, "", location.pathname + location.search);
            openOwnerModal(document.activeElement);
            return;
        }
        if (h && h !== "#") {
            var targetPanel = resolveHash(h);
            if (targetPanel) show(targetPanel, false, true);
        }
    });

    /* ---- theme toggle: Sacred Veda Parchment -> Digital -> Light Table ---- */
    var themeBtn = document.getElementById("mk-theme-toggle");
    if (themeBtn) {
        var themes = [
            { id: "parchment", cls: "theme-parchment", label: "Theme: Parchment", color: "#ebd9b4" },
            { id: "nordic", cls: "theme-nordic", label: "Theme: Digital", color: "#0B1120" },
            { id: "light", cls: "", label: "Theme: Light Table", color: "#d9e4e1" }
        ];
        var themeLabel = themeBtn.querySelector(".mk-theme-toggle__label");
        var themeColorMeta = document.querySelector("meta[name='theme-color']");
        function applyTheme(themeId) {
            if (themeId === "digital") themeId = "nordic";
            var match = themes[0];
            themes.forEach(function (t) {
                if (t.cls) body.classList.remove(t.cls);
                if (t.id === themeId) match = t;
            });
            if (match.cls) body.classList.add(match.cls);
            themeBtn.setAttribute("data-theme", match.id);
            themeBtn.setAttribute("aria-pressed", match.id !== "light" ? "true" : "false");
            if (themeLabel) themeLabel.textContent = match.label;
            if (themeColorMeta) themeColorMeta.setAttribute("content", match.color);
            if (typeof syncDigitalCanvas === "function") syncDigitalCanvas();
        }
        var initialTheme = "parchment";
        try {
            var saved = localStorage.getItem("mk-theme-v3");
            if (saved === "light" || saved === "parchment" || saved === "nordic" || saved === "digital") initialTheme = saved;
        } catch (_) {}
        applyTheme(initialTheme);
        themeBtn.addEventListener("click", function () {
            var current = themeBtn.getAttribute("data-theme") || "parchment";
            var idx = themes.findIndex(function (t) { return t.id === current; });
            var next = themes[(idx + 1) % themes.length].id;
            applyTheme(next);
            if (next === "parchment") {
                getParchmentAudioCtx();
                playParchmentPageTurn(false);
            } else if (next === "nordic") {
                getParchmentAudioCtx();
                playDigitalTransition(true);
            }
            if (!(reduceMotionMedia && reduceMotionMedia.matches)) {
                [
                    ".mk-eyebrow", "#mk-title", ".mk-lede", ".mk-hero__actions", ".mk-hero .mk-slide",
                    ".mk-veda-cover", ".mk-veda-cover__leaf--main", ".mk-veda-cover__seal",
                    ".mk-hero__copy"
                ].forEach(function (sel) {
                    var el = document.querySelector(sel);
                    if (!el) return;
                    el.style.animation = "none";
                    void el.offsetWidth;
                    el.style.animation = "";
                });
            }
            try { localStorage.setItem("mk-theme-v3", next); } catch (_) {}
        });
    }

    /* ---- Digital Theme: 60fps Interactive Neural-Circuit Constellation Canvas ---- */
    var digitalCanvas = document.getElementById("mk-digital-canvas");
    var digitalRaf = 0;
    function syncDigitalCanvas() {
        if (!digitalCanvas) return;
        var isDigital = body.classList.contains("theme-nordic");
        var rm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!isDigital || rm) {
            if (digitalRaf) { cancelAnimationFrame(digitalRaf); digitalRaf = 0; }
            return;
        }
        if (digitalRaf) return;
        var ctx = digitalCanvas.getContext("2d");
        if (!ctx) return;

        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var w = 0, h = 0;
        var nodes = [];
        var pointer = { x: -9999, y: -9999, active: false };
        var palette = ["rgba(56, 189, 248, 0.85)", "rgba(129, 140, 248, 0.85)", "rgba(52, 211, 153, 0.8)"];

        function resizeCanvas() {
            w = window.innerWidth || 1280;
            h = window.innerHeight || 800;
            digitalCanvas.width = Math.round(w * dpr);
            digitalCanvas.height = Math.round(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            var targetCount = Math.min(54, Math.max(24, Math.round((w * h) / 26000)));
            if (nodes.length !== targetCount) {
                nodes = [];
                for (var i = 0; i < targetCount; i++) {
                    nodes.push({
                        x: Math.random() * w,
                        y: Math.random() * h,
                        vx: (Math.random() - 0.5) * 0.34,
                        vy: (Math.random() - 0.5) * 0.34,
                        r: 1.4 + Math.random() * 1.6,
                        color: palette[i % palette.length],
                        phase: Math.random() * Math.PI * 2
                    });
                }
            }
        }
        resizeCanvas();

        if (!digitalCanvas._wired) {
            digitalCanvas._wired = true;
            window.addEventListener("resize", function () {
                if (body.classList.contains("theme-nordic")) resizeCanvas();
            });
            document.addEventListener("pointermove", function (e) {
                if (!body.classList.contains("theme-nordic") || e.pointerType === "touch") return;
                pointer.x = e.clientX;
                pointer.y = e.clientY;
                pointer.active = true;
            }, { passive: true });
            document.addEventListener("pointerleave", function () {
                pointer.active = false;
            });
        }

        function drawFrame(t) {
            if (!body.classList.contains("theme-nordic")) { digitalRaf = 0; return; }
            ctx.clearRect(0, 0, w, h);

            var maxDist = 148;
            var maxDistSq = maxDist * maxDist;

            for (var i = 0; i < nodes.length; i++) {
                var n = nodes[i];
                n.x += n.vx;
                n.y += n.vy;
                if (n.x < 0 || n.x > w) n.vx *= -1;
                if (n.y < 0 || n.y > h) n.vy *= -1;
                n.x = Math.max(0, Math.min(w, n.x));
                n.y = Math.max(0, Math.min(h, n.y));

                for (var j = i + 1; j < nodes.length; j++) {
                    var m = nodes[j];
                    var dx = n.x - m.x;
                    var dy = n.y - m.y;
                    var d2 = dx * dx + dy * dy;
                    if (d2 < maxDistSq) {
                        var alpha = (1 - Math.sqrt(d2) / maxDist) * 0.24;
                        ctx.strokeStyle = "rgba(56, 189, 248, " + alpha.toFixed(3) + ")";
                        ctx.lineWidth = 0.85;
                        ctx.beginPath();
                        ctx.moveTo(n.x, n.y);
                        ctx.lineTo(m.x, m.y);
                        ctx.stroke();
                    }
                }

                if (pointer.active) {
                    var pdx = n.x - pointer.x;
                    var pdy = n.y - pointer.y;
                    var pd2 = pdx * pdx + pdy * pdy;
                    if (pd2 < 28000) {
                        var pAlpha = (1 - Math.sqrt(pd2) / 168) * 0.45;
                        ctx.strokeStyle = "rgba(244, 114, 182, " + pAlpha.toFixed(3) + ")";
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(n.x, n.y);
                        ctx.lineTo(pointer.x, pointer.y);
                        ctx.stroke();
                    }
                }

                var pulse = 0.65 + 0.35 * Math.sin(t * 0.002 + n.phase);
                ctx.globalAlpha = pulse;
                ctx.fillStyle = n.color;
                ctx.beginPath();
                ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 1;
            }

            digitalRaf = requestAnimationFrame(drawFrame);
        }

        digitalRaf = requestAnimationFrame(drawFrame);
    }
    syncDigitalCanvas();

    /* ---- hero cursor grid spotlight ---- */
    var hero = document.querySelector(".mk-hero");
    if (hero) {
        var rafId = 0, nextX = 0, nextY = 0;
        hero.addEventListener("pointermove", function (e) {
            var rect = hero.getBoundingClientRect();
            nextX = e.clientX - rect.left;
            nextY = e.clientY - rect.top;
            if (!rafId) {
                rafId = requestAnimationFrame(function () {
                    hero.style.setProperty("--mx", nextX + "px");
                    hero.style.setProperty("--my", nextY + "px");
                    hero.classList.add("is-grid-active");
                    rafId = 0;
                });
            }
        });
        hero.addEventListener("pointerleave", function () {
            hero.classList.remove("is-grid-active");
        });
    }

    /* ---- Nordic Frost interactive aura parallax & cursor glow ---- */
    var auraOrbs = [].slice.call(document.querySelectorAll(".mk-aura-orb[data-parallax]"));
    var auraCursor = document.getElementById("mk-aura-cursor");
    var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var touchOnly = window.matchMedia && window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    if ((auraOrbs.length || auraCursor) && !reducedMotion && !touchOnly) {
        var targetNX = 0, targetNY = 0, curNX = 0, curNY = 0;
        var targetCX = window.innerWidth * 0.5, targetCY = window.innerHeight * 0.5;
        var curCX = targetCX, curCY = targetCY;
        var auraRaf = 0;
        var LERP = 0.07;

        function tickAura() {
            if (!body.classList.contains("theme-nordic")) { auraRaf = 0; return; }
            curNX += (targetNX - curNX) * LERP;
            curNY += (targetNY - curNY) * LERP;
            curCX += (targetCX - curCX) * LERP;
            curCY += (targetCY - curCY) * LERP;

            auraOrbs.forEach(function (orb) {
                var range = parseFloat(orb.getAttribute("data-parallax")) || 30;
                var ox = (curNX * range * 2).toFixed(2);
                var oy = (curNY * range * 2).toFixed(2);
                orb.style.transform = "translate3d(" + ox + "px, " + oy + "px, 0)";
            });

            if (auraCursor) {
                auraCursor.style.transform = "translate3d(" + curCX.toFixed(1) + "px, " + curCY.toFixed(1) + "px, 0)";
            }

            var settled = Math.abs(targetNX - curNX) < 0.0005 &&
                Math.abs(targetNY - curNY) < 0.0005 &&
                Math.abs(targetCX - curCX) < 0.25 &&
                Math.abs(targetCY - curCY) < 0.25;
            if (!settled) {
                auraRaf = requestAnimationFrame(tickAura);
            } else {
                auraRaf = 0;
            }
        }

        document.addEventListener("pointermove", function (e) {
            if (e.pointerType === "touch" || !body.classList.contains("theme-nordic")) return;
            targetNX = (e.clientX / (window.innerWidth || 1)) - 0.5;
            targetNY = (e.clientY / (window.innerHeight || 1)) - 0.5;
            targetCX = e.clientX;
            targetCY = e.clientY;
            body.classList.add("is-aura-active");
            if (!auraRaf) auraRaf = requestAnimationFrame(tickAura);
        }, { passive: true });

        document.addEventListener("pointerleave", function () {
            body.classList.remove("is-aura-active");
            targetNX = 0;
            targetNY = 0;
            if (!auraRaf && body.classList.contains("theme-nordic")) auraRaf = requestAnimationFrame(tickAura);
        });
    }

    /* ---- Intro wall mural: airy tapered silhouette twigs, pointed leaves & drifting leaf fall ---- */
    var mural = document.getElementById("mk-intro-mural");
    if (mural) {
        var NS = "http://www.w3.org/2000/svg";
        var seed = 20261207;
        function rand() {
            seed = (seed + 0x6D2B79F5) | 0;
            var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        }
        function svgEl(tag, attrs) {
            var el = document.createElementNS(NS, tag);
            for (var k in attrs) {
                if (Object.prototype.hasOwnProperty.call(attrs, k)) el.setAttribute(k, String(attrs[k]));
            }
            return el;
        }
        function cubicPt(b, t) {
            var mt = 1 - t;
            var mt2 = mt * mt, t2 = t * t;
            var x = mt2 * mt * b[0] + 3 * mt2 * t * b[2] + 3 * mt * t2 * b[4] + t2 * t * b[6];
            var y = mt2 * mt * b[1] + 3 * mt2 * t * b[3] + 3 * mt * t2 * b[5] + t2 * t * b[7];
            var dx = 3 * mt2 * (b[2] - b[0]) + 6 * mt * t * (b[4] - b[2]) + 3 * t2 * (b[6] - b[4]);
            var dy = 3 * mt2 * (b[3] - b[1]) + 6 * mt * t * (b[5] - b[3]) + 3 * t2 * (b[7] - b[5]);
            return { x: x, y: y, ang: Math.atan2(dy, dx) * (180 / Math.PI) };
        }
        function addLeaf(parent, x, y, deg, len, wid) {
            var qx = (len * 0.40).toFixed(1), lx = len.toFixed(1), w = wid.toFixed(1);
            parent.appendChild(svgEl("path", {
                d: "M0,0 Q" + qx + ",-" + w + " " + lx + ",0 Q" + qx + "," + w + " 0,0 Z",
                transform: "translate(" + x.toFixed(1) + "," + y.toFixed(1) + ") rotate(" + deg.toFixed(1) + ")",
                fill: "var(--mural-leaf)"
            }));
        }
        function addCluster(parent, x, y, baseDeg, count, scale, anchors) {
            for (var i = 0; i < count; i++) {
                var spread = (i - (count - 1) / 2) * (22 + rand() * 8) + (rand() - 0.5) * 8;
                var len = (8.5 + rand() * 5.2) * scale;
                var wid = (1.65 + rand() * 0.75) * scale;
                addLeaf(parent, x, y, baseDeg + spread, len, wid);
            }
            if (anchors && x > 24 && x < 520 && y < 370 && rand() > 0.3) {
                anchors.push({ x: x, y: y, scale: scale });
            }
        }
        function addSlenderShoot(twigsG, leavesG, x, y, angleDeg, length, thickness, anchors) {
            var rad = angleDeg * (Math.PI / 180);
            var bend = (rand() - 0.5) * 0.42;
            var mx = x + Math.cos(rad + bend * 0.45) * (length * 0.54);
            var my = y + Math.sin(rad + bend * 0.45) * (length * 0.54);
            var ex = x + Math.cos(rad + bend) * length;
            var ey = y + Math.sin(rad + bend) * length;
            twigsG.appendChild(svgEl("path", {
                d: "M" + x.toFixed(1) + "," + y.toFixed(1) + " Q" + mx.toFixed(1) + "," + my.toFixed(1) + " " + ex.toFixed(1) + "," + ey.toFixed(1),
                stroke: "var(--mural-twig)",
                "stroke-width": thickness.toFixed(2),
                "stroke-linecap": "round"
            }));
            addCluster(leavesG, mx, my, angleDeg + (rand() > 0.5 ? -34 : 34), 2, 0.85, anchors);
            addCluster(leavesG, ex, ey, angleDeg + bend * 30, 3, 0.94, anchors);

            if (length > 36) {
                var forkDeg = angleDeg + (rand() > 0.5 ? 26 : -26);
                var fr = forkDeg * (Math.PI / 180);
                var fx = mx + Math.cos(fr) * (length * 0.46);
                var fy = my + Math.sin(fr) * (length * 0.46);
                twigsG.appendChild(svgEl("path", {
                    d: "M" + mx.toFixed(1) + "," + my.toFixed(1) + " L" + fx.toFixed(1) + "," + fy.toFixed(1),
                    stroke: "var(--mural-twig)",
                    "stroke-width": Math.max(0.55, thickness * 0.6).toFixed(2),
                    "stroke-linecap": "round"
                }));
                addCluster(leavesG, fx, fy, forkDeg, 3, 0.82, anchors);
            }
        }
        function addDroopingTwig(twigsG, x, y, dropLen, driftX, anchors) {
            var g = svgEl("g", { class: "mk-mural__droop" });
            g.style.setProperty("--droop-dur", (6.0 + rand() * 3.5).toFixed(2) + "s");
            g.style.setProperty("--droop-delay", (-rand() * 5).toFixed(2) + "s");
            var cx1 = x + driftX * 0.35 + (rand() - 0.5) * 6;
            var cy1 = y + dropLen * 0.48;
            var ex = x + driftX;
            var ey = y + dropLen;
            g.appendChild(svgEl("path", {
                d: "M" + x.toFixed(1) + "," + y.toFixed(1) + " Q" + cx1.toFixed(1) + "," + cy1.toFixed(1) + " " + ex.toFixed(1) + "," + ey.toFixed(1),
                stroke: "var(--mural-twig)",
                "stroke-width": (0.65 + rand() * 0.35).toFixed(2),
                "stroke-linecap": "round"
            }));
            var steps = 2 + Math.floor(rand() * 2);
            for (var i = 1; i <= steps; i++) {
                var t = i / (steps + 0.4);
                var px = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * cx1 + t * t * ex;
                var py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * cy1 + t * t * ey;
                var side = i % 2 === 0 ? 1 : -1;
                addLeaf(g, px, py, 90 + side * (28 + rand() * 18), 7.5 + rand() * 3.5, 1.55 + rand() * 0.5);
            }
            addCluster(g, ex, ey, 90 + (driftX >= 0 ? 8 : -8), 2, 0.78, anchors);
            twigsG.appendChild(g);
        }

        function populateBough(twigsG, leavesG, specs, anchors) {
            specs.forEach(function (spec) {
                spec.tShoots.forEach(function (entry) {
                    var pt = cubicPt(spec.curve, entry.t);
                    var ang = pt.ang + entry.offsetDeg;
                    addSlenderShoot(twigsG, leavesG, pt.x, pt.y, ang, entry.len, entry.w, anchors);
                });
                if (spec.tDroops) {
                    spec.tDroops.forEach(function (entry) {
                        var pt = cubicPt(spec.curve, entry.t);
                        addDroopingTwig(twigsG, pt.x, pt.y + 1, entry.drop, entry.drift, anchors);
                    });
                }
                if (spec.tipCluster) {
                    var end = cubicPt(spec.curve, 1);
                    addCluster(leavesG, end.x, end.y, end.ang, 3, 0.88, anchors);
                }
            });
        }

        var upperTwigs = mural.querySelector(".mk-mural__upper-twigs");
        var upperLeaves = mural.querySelector(".mk-mural__upper-leaves");
        var lowerTwigs = mural.querySelector(".mk-mural__lower-twigs");
        var lowerLeaves = mural.querySelector(".mk-mural__lower-leaves");
        var fallingG = mural.querySelector(".mk-mural__falling");
        var anchors = [];

        if (upperTwigs && upperLeaves) {
            populateBough(upperTwigs, upperLeaves, [
                {
                    curve: [-30, 162, 110, 145, 265, 123, 385, 114],
                    tShoots: [
                        { t: 0.22, offsetDeg: -36, len: 36, w: 1.25 },
                        { t: 0.36, offsetDeg: 42, len: 28, w: 1.05 },
                        { t: 0.62, offsetDeg: -34, len: 32, w: 1.0 },
                        { t: 0.84, offsetDeg: -28, len: 26, w: 0.9 }
                    ],
                    tDroops: [
                        { t: 0.28, drop: 34, drift: -6 },
                        { t: 0.56, drop: 38, drift: 7 },
                        { t: 0.78, drop: 30, drift: 5 }
                    ]
                },
                {
                    curve: [385, 114, 448, 110, 496, 113, 534, 122],
                    tShoots: [
                        { t: 0.35, offsetDeg: -34, len: 26, w: 0.85 },
                        { t: 0.68, offsetDeg: 32, len: 22, w: 0.75 }
                    ],
                    tDroops: [
                        { t: 0.52, drop: 32, drift: 8 }
                    ],
                    tipCluster: true
                },
                {
                    curve: [148, 140, 210, 112, 290, 82, 442, 76],
                    tShoots: [
                        { t: 0.25, offsetDeg: -32, len: 30, w: 1.05 },
                        { t: 0.52, offsetDeg: -26, len: 28, w: 0.9 },
                        { t: 0.76, offsetDeg: 28, len: 24, w: 0.8 }
                    ],
                    tDroops: [
                        { t: 0.42, drop: 26, drift: 4 }
                    ],
                    tipCluster: true
                },
                {
                    curve: [278, 124, 332, 134, 422, 152, 494, 153],
                    tShoots: [
                        { t: 0.42, offsetDeg: 30, len: 24, w: 0.85 },
                        { t: 0.74, offsetDeg: -24, len: 22, w: 0.75 }
                    ],
                    tDroops: [
                        { t: 0.60, drop: 28, drift: 6 }
                    ],
                    tipCluster: true
                }
            ], anchors);
        }

        if (lowerTwigs && lowerLeaves) {
            populateBough(lowerTwigs, lowerLeaves, [
                {
                    curve: [-30, 324, 90, 324, 200, 294, 294, 291],
                    tShoots: [
                        { t: 0.20, offsetDeg: -38, len: 34, w: 1.2 },
                        { t: 0.44, offsetDeg: -34, len: 32, w: 1.05 },
                        { t: 0.64, offsetDeg: -30, len: 26, w: 0.9 }
                    ],
                    tDroops: [
                        { t: 0.30, drop: 36, drift: -5 },
                        { t: 0.58, drop: 34, drift: 6 },
                        { t: 0.88, drop: 32, drift: -4 }
                    ]
                },
                {
                    curve: [294, 291, 372, 292, 460, 314, 530, 338],
                    tShoots: [
                        { t: 0.32, offsetDeg: -32, len: 30, w: 0.95 },
                        { t: 0.58, offsetDeg: -26, len: 28, w: 0.85 },
                        { t: 0.78, offsetDeg: 28, len: 22, w: 0.75 }
                    ],
                    tDroops: [
                        { t: 0.44, drop: 36, drift: 7 },
                        { t: 0.72, drop: 30, drift: 5 }
                    ],
                    tipCluster: true
                },
                {
                    curve: [112, 319, 176, 344, 290, 384, 406, 381],
                    tShoots: [
                        { t: 0.28, offsetDeg: 32, len: 28, w: 0.95 },
                        { t: 0.58, offsetDeg: -28, len: 26, w: 0.85 },
                        { t: 0.80, offsetDeg: 24, len: 22, w: 0.75 }
                    ],
                    tDroops: [
                        { t: 0.46, drop: 30, drift: 5 }
                    ],
                    tipCluster: true
                }
            ], anchors);
        }

        if (fallingG && anchors.length) {
            var leafCount = Math.min(14, anchors.length);
            var step = Math.max(1, Math.floor(anchors.length / leafCount));
            for (var f = 0; f < leafCount; f++) {
                var a = anchors[(f * step) % anchors.length];
                var wrap = svgEl("g", { transform: "translate(" + a.x.toFixed(1) + "," + a.y.toFixed(1) + ")" });
                var maxFall = Math.max(85, 438 - a.y);
                var fallDy = Math.min(maxFall, 130 + rand() * 110);
                var leaf = svgEl("path", {
                    class: "mk-mural__falling-leaf",
                    d: "M0,0 Q4.6,-2.1 11.2,0 Q4.6,2.1 0,0 Z",
                    fill: "var(--mural-leaf)"
                });
                leaf.style.setProperty("--fall-dx", ((rand() - 0.3) * 52).toFixed(1) + "px");
                leaf.style.setProperty("--fall-sway", ((rand() > 0.5 ? 1 : -1) * (10 + rand() * 14)).toFixed(1) + "px");
                leaf.style.setProperty("--fall-dy", fallDy.toFixed(1) + "px");
                leaf.style.setProperty("--fall-rot-0", (rand() * 120 - 60).toFixed(0) + "deg");
                leaf.style.setProperty("--fall-rot-1", (160 + rand() * 190).toFixed(0) + "deg");
                leaf.style.setProperty("--fall-dur", (8.0 + rand() * 5.0).toFixed(2) + "s");
                leaf.style.setProperty("--fall-delay", (-rand() * 11).toFixed(2) + "s");
                wrap.appendChild(leaf);
                fallingG.appendChild(wrap);
            }
        }
    }
})();
