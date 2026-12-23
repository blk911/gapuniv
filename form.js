/**
 * GAP University — program explorer, signup modal, and form handling.
 *
 * Plug in a live backend in 10 seconds:
 *   const FORM_ENDPOINT = 'https://formspree.io/f/yourFormId';
 *
 * Leave FORM_ENDPOINT empty to open a pre-filled mailto instead of faking a save.
 */
const FORM_ENDPOINT = '';
const FALLBACK_EMAIL = 'hello@gapuniversity.com';

(function () {
    'use strict';

    const STAGE_COUNT = 8;
    let currentStage = 0;
    let lastFocus = null;

    const tabs = Array.from(document.querySelectorAll('.stage-rail [role="tab"]'));
    const panels = Array.from(document.querySelectorAll('.stage'));
    const prevBtn = document.getElementById('stage-prev');
    const nextBtn = document.getElementById('stage-next');
    const countEl = document.getElementById('stage-count');
    const overview = document.getElementById('stage-overview');
    const overviewToggle = document.getElementById('overview-toggle');

    const modalRoot = document.getElementById('signup-modal');
    const modal = modalRoot.querySelector('.modal');
    const form = document.getElementById('signup-form');
    const successBox = document.getElementById('form-success');
    const fallbackBox = document.getElementById('form-fallback');
    const mailtoLink = document.getElementById('mailto-link');
    const errorEl = document.getElementById('form-error');

    function showStage(index) {
        currentStage = Math.max(0, Math.min(STAGE_COUNT - 1, index));
        tabs.forEach(function (tab, i) {
            const selected = i === currentStage;
            tab.setAttribute('aria-selected', selected ? 'true' : 'false');
            tab.tabIndex = selected ? 0 : -1;
        });
        panels.forEach(function (panel, i) {
            panel.hidden = i !== currentStage;
        });
        prevBtn.disabled = currentStage === 0;
        nextBtn.textContent = currentStage === STAGE_COUNT - 1 ? 'Get Early Access' : 'Next stage';
        countEl.textContent = (currentStage + 1) + ' of ' + STAGE_COUNT;
        const activeTab = tabs[currentStage];
        if (activeTab && activeTab.scrollIntoView) {
            activeTab.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' });
        }
    }

    tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
            showStage(Number(tab.dataset.stage));
        });
        tab.addEventListener('keydown', function (event) {
            if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                event.preventDefault();
                showStage(currentStage + 1);
                tabs[currentStage].focus();
            } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                event.preventDefault();
                showStage(currentStage - 1);
                tabs[currentStage].focus();
            }
        });
    });

    document.querySelectorAll('#stage-overview [data-stage]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            showStage(Number(btn.dataset.stage));
            overview.hidden = true;
            overviewToggle.setAttribute('aria-expanded', 'false');
            document.getElementById('program').scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });

    overviewToggle.addEventListener('click', function () {
        const open = overview.hidden;
        overview.hidden = !open;
        overviewToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    prevBtn.addEventListener('click', function () {
        showStage(currentStage - 1);
    });

    nextBtn.addEventListener('click', function () {
        if (currentStage === STAGE_COUNT - 1) {
            openModal();
            return;
        }
        showStage(currentStage + 1);
    });

    function focusableInModal() {
        return Array.from(modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
            .filter(function (el) {
                return !el.disabled && el.offsetParent !== null;
            });
    }

    function openModal() {
        lastFocus = document.activeElement;
        modalRoot.hidden = false;
        document.body.style.overflow = 'hidden';
        form.hidden = false;
        successBox.hidden = true;
        fallbackBox.hidden = true;
        errorEl.hidden = true;
        const first = form.querySelector('input');
        (first || modal).focus();
    }

    function closeModal() {
        modalRoot.hidden = true;
        document.body.style.overflow = '';
        if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    document.querySelectorAll('[data-open-modal]').forEach(function (btn) {
        btn.addEventListener('click', openModal);
    });
    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
        btn.addEventListener('click', closeModal);
    });

    document.addEventListener('keydown', function (event) {
        if (modalRoot.hidden) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            closeModal();
            return;
        }
        if (event.key !== 'Tab') return;
        const items = focusableInModal();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });

    function readForm() {
        const data = new FormData(form);
        return {
            location: (data.get('location') || '').toString().trim(),
            name: (data.get('name') || '').toString().trim(),
            email: (data.get('email') || '').toString().trim(),
            phone: (data.get('phone') || '').toString().trim(),
            note: (data.get('note') || '').toString().trim()
        };
    }

    function validate(values) {
        if (!values.location) return 'Choose Lone Tree, Castle Pines, or Either.';
        if (!values.name) return 'Please enter your name.';
        if (!values.email || values.email.indexOf('@') === -1) return 'Please enter a valid email.';
        return '';
    }

    function buildMailto(values) {
        const subject = encodeURIComponent('GAP University early access — ' + values.location);
        const body = encodeURIComponent(
            'Location: ' + values.location + '\n' +
            'Name: ' + values.name + '\n' +
            'Email: ' + values.email + '\n' +
            'Phone: ' + (values.phone || 'Not provided') + '\n' +
            'Question / Note: ' + (values.note || 'None') + '\n'
        );
        return 'mailto:' + FALLBACK_EMAIL + '?subject=' + subject + '&body=' + body;
    }

    function showMailto(values) {
        const href = buildMailto(values);
        mailtoLink.href = href;
        form.hidden = true;
        fallbackBox.hidden = false;
        window.location.href = href;
    }

    form.addEventListener('input', function () {
        errorEl.hidden = true;
    });
    form.addEventListener('change', function () {
        errorEl.hidden = true;
    });

    form.addEventListener('submit', async function (event) {
        event.preventDefault();
        const values = readForm();
        const problem = validate(values);
        if (problem) {
            errorEl.textContent = problem;
            errorEl.hidden = false;
            return;
        }
        errorEl.hidden = true;

        if (!FORM_ENDPOINT) {
            showMailto(values);
            return;
        }

        try {
            const payload = new FormData();
            payload.set('location', values.location);
            payload.set('name', values.name);
            payload.set('email', values.email);
            payload.set('phone', values.phone);
            payload.set('note', values.note);
            const response = await fetch(FORM_ENDPOINT, {
                method: 'POST',
                body: payload,
                headers: { Accept: 'application/json' }
            });
            if (!response.ok) throw new Error('Form endpoint rejected the request');
            form.hidden = true;
            successBox.hidden = false;
        } catch (err) {
            showMailto(values);
        }
    });

    showStage(0);
})();
