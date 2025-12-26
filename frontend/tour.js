// Lightweight guided tour across pages using sessionStorage
(function(){
  const TOUR_STEPS = [
    { page: 'landing.html', selector: '.hero-inner', title: 'Welcome', text: 'Welcome to Church Planner — this short tour will walk you through the main areas.' },
    { page: 'index.html', selector: '.header', title: 'Live Dashboard', text: 'This is the Live Dashboard showing current activities and room clocks.' },
    { page: 'index.html', selector: '#rooms', title: 'Rooms Overview', text: 'Rooms show active events and quick controls for fullscreen display.' },
    { page: 'start_planning.html', selector: '#eventForm', protected: true, title: 'Schedule Event', text: 'Create events here: set title, date, times, and assign a room.' },
    { page: 'edit_event.html', selector: '#eventForm', protected: true, title: 'Edit Event', text: 'Edit an event — same form as creating, but used for updates.' },
    { page: 'view_plans.html', selector: '#scheduleContainer', protected: true, title: 'Schedule Viewer', text: 'Generate daily/weekly/monthly timetables here.' },
    { page: 'view_plans.html', selector: '#exportSchedule', protected: true, title: 'Export Schedule', text: 'Use this button to export the current timetable to PDF.' },
    { page: 'reports.html', selector: '.filters', protected: true, title: 'Reports & Analytics', text: 'View statistics and exportable reports for events and attendance.' },
    { page: 'admin.html', selector: '#roomsTable', protected: true, title: 'Management Panel - Rooms', text: 'Manage rooms and venues here. Add, edit, or delete rooms as needed.' },
    { page: 'admin.html', selector: '#roomSelector', protected: true, title: 'Room Selector', text: 'This selector is used across the app to choose a room when scheduling events.' }
  ];

  function getCurrentPage() {
    return window.location.pathname.split('/').pop() || 'index.html';
  }

  function startTour() {
    // Check persistent skip
    if (localStorage.getItem('tourSkipped') === '1') return;
    sessionStorage.setItem('tourActive', '1');
    sessionStorage.setItem('tourStep', '0');
    // navigate to first step; don't force login here — guest flow will simulate protected steps
    const first = TOUR_STEPS[0];
    if (getCurrentPage() !== first.page) window.location.href = first.page;
    else showStep();
  }

  function endTour() {
    sessionStorage.removeItem('tourActive');
    sessionStorage.removeItem('tourStep');
    sessionStorage.removeItem('tourPendingAfterLogin');
    removeOverlay();
  }

  function showStep() {
    const active = sessionStorage.getItem('tourActive');
    if (!active) return;
    let stepIndex = parseInt(sessionStorage.getItem('tourStep') || '0', 10);
    if (isNaN(stepIndex) || stepIndex < 0) stepIndex = 0;
    if (stepIndex >= TOUR_STEPS.length) { endTour(); return; }

    const step = TOUR_STEPS[stepIndex];
    const current = getCurrentPage();
    // If the step is on a different page, navigate there. If the user is not authenticated and
    // the step is marked as protected we'll show a simulated overlay instead of redirecting to login.
    if (current !== step.page) {
      const needsAuth = step.protected || false;
      const isAuthed = window.AuthService && typeof AuthService.isAuthenticated === 'function' ? AuthService.isAuthenticated() : false;
      if (!isAuthed && needsAuth) {
        // Show simulated informational overlay for this step without navigation
        removeOverlay();
        const sim = document.createElement('div');
        sim.id = 'siteTourOverlay';
        sim.className = 'tour-overlay';
        sim.innerHTML = `
          <div class="tour-box" role="dialog" aria-modal="true">
            <h3 class="tour-title">${step.title} (preview)</h3>
            <div class="tour-text">${step.text} <small style="display:block;margin-top:8px;color:var(--text-light);">This feature requires login — you can simulate it in the tour or log in to interact.</small></div>
            <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px;">
              <button class="btn" id="tourSimulate">Simulate</button>
              <button class="btn btn-primary" id="tourLogin">Login</button>
              <button class="btn btn-secondary" id="tourDontShow">Don't show again</button>
            </div>
          </div>`;
        document.body.appendChild(sim);
        document.getElementById('tourSimulate').addEventListener('click', () => {
          // advance as if the page were shown
          sessionStorage.setItem('tourStep', String(stepIndex + 1));
          showStep();
        });
        document.getElementById('tourLogin').addEventListener('click', () => {
          sessionStorage.setItem('tourPendingAfterLogin', '1');
          sessionStorage.setItem('tourStep', String(stepIndex));
          window.location.href = 'login.html';
        });
        document.getElementById('tourDontShow').addEventListener('click', () => {
          localStorage.setItem('tourSkipped', '1');
          endTour();
        });
        return;
      }
      // otherwise perform normal navigation
      window.location.href = step.page;
      return;
    }

    removeOverlay();
    const overlay = document.createElement('div');
    overlay.id = 'siteTourOverlay';
    overlay.className = 'tour-overlay';
    overlay.innerHTML = `
      <div class="tour-box" role="dialog" aria-modal="true">
        <h3 class="tour-title"></h3>
        <div class="tour-text"></div>
        <div class="tour-controls">
          <button class="tour-prev btn">Prev</button>
          <button class="tour-next btn btn-primary">Next</button>
          <button class="tour-end btn btn-secondary">End Tour</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    const titleEl = overlay.querySelector('.tour-title');
    const textEl = overlay.querySelector('.tour-text');
    titleEl.textContent = step.title;
    textEl.textContent = step.text;

    const target = document.querySelector(step.selector) || null;
    if (target) {
      target.classList.add('tour-highlight');
      // Try to position the box near the target
      const rect = target.getBoundingClientRect();
      const box = overlay.querySelector('.tour-box');
      box.style.position = 'absolute';
      const top = Math.max(12, rect.top + window.scrollY + rect.height + 12);
      box.style.left = Math.max(12, rect.left + window.scrollX) + 'px';
      box.style.top = top + 'px';
      box.style.maxWidth = '420px';
    } else {
      // center
      const box = overlay.querySelector('.tour-box');
      box.style.position = 'fixed';
      box.style.left = '50%';
      box.style.top = '20%';
      box.style.transform = 'translateX(-50%)';
    }

    overlay.querySelector('.tour-next').addEventListener('click', () => {
      sessionStorage.setItem('tourStep', String(stepIndex + 1));
      showStep();
    });
    overlay.querySelector('.tour-prev').addEventListener('click', () => {
      sessionStorage.setItem('tourStep', String(Math.max(0, stepIndex - 1)));
      showStep();
    });
    overlay.querySelector('.tour-end').addEventListener('click', endTour);

    // add persistent don't-show toggle inside normal overlay
    const toggle = document.createElement('button');
    toggle.className = 'btn';
    toggle.style.marginLeft = '8px';
    toggle.textContent = localStorage.getItem('tourSkipped') === '1' ? "Don't show (enabled)" : "Don't show again";
    toggle.addEventListener('click', () => {
      localStorage.setItem('tourSkipped', '1');
      endTour();
    });
    overlay.querySelector('.tour-controls').appendChild(toggle);
  }

  function removeOverlay() {
    const existing = document.getElementById('siteTourOverlay');
    if (existing) existing.remove();
    document.querySelectorAll('.tour-highlight').forEach(el => el.classList.remove('tour-highlight'));
  }

  // Resume tour after login if pending
  function resumeAfterLogin() {
    if (sessionStorage.getItem('tourPendingAfterLogin') === '1') {
      sessionStorage.removeItem('tourPendingAfterLogin');
      const prev = parseInt(sessionStorage.getItem('tourStep') || '0', 10) || 0;
      // Advance to the next logical step after landing/login
      const next = Math.min(prev + 1, TOUR_STEPS.length - 1);
      sessionStorage.setItem('tourActive', '1');
      sessionStorage.setItem('tourStep', String(next));
      const dest = TOUR_STEPS[next] && TOUR_STEPS[next].page ? TOUR_STEPS[next].page : 'index.html';
      window.location.href = dest;
    }
  }

  // On load, resume or run showStep if tour active
  document.addEventListener('DOMContentLoaded', () => {
    resumeAfterLogin();
    if (sessionStorage.getItem('tourActive') === '1') {
      setTimeout(showStep, 150);
    }
  });

  // expose startTour to global scope for the landing button
  window.startTour = startTour;
  window.endTour = endTour;
})();
