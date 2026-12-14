// === 11. PUBLICZNY PRZEŁĄCZNIK MOTYWU (DLA WSZYSTKICH) ===
  function ensurePublicToggle(hasAnyThemeAvailable) {
    const bar = document.querySelector('.utility-bar') || document.querySelector('.topbar');
    if (!bar) return;

    let btn = document.getElementById('seasonPublicToggle');
    if (!hasAnyThemeAvailable && !isUserDisabled()) {
      if (btn) btn.remove();
      return;
    }

    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'seasonPublicToggle';
      btn.className = 'season-toggle-btn';
      btn.addEventListener('click', () => {
        const nextOff = !isUserDisabled();
        setUserDisabled(nextOff);
        if (nextOff) {
          applySelection({ key: null, disabledByUser: true });
          notifyToast('Motyw sezonowy wyłączony — tryb podstawowy.');
        } else {
          applySelection(resolveCurrentSelection());
          notifyToast('Motyw sezonowy włączony.');
        }
      });

      const langSw = bar.querySelector('.lang-switcher');
      const actions = bar.querySelector('.icon-actions');
      if (langSw && langSw.parentNode) langSw.parentNode.insertBefore(btn, langSw);
      else if (actions) actions.insertBefore(btn, actions.firstChild);
      else bar.appendChild(btn);
    }

    const off = isUserDisabled();
    const lang = localStorage.getItem('mecepy_lang') || 'pl';
    btn.classList.toggle('is-off', off);
    btn.innerHTML = `<span class="season-toggle-dot"></span><span>${
      off
        ? (lang === 'en' ? 'Theme: OFF' : 'Motyw: WYŁ')
        : (lang === 'en' ? 'Theme: ON' : 'Motyw: WŁ')
    }</span>`;
  }
