document.addEventListener('DOMContentLoaded', () => {
  const loginModal = document.getElementById('loginModal');
  const signupModal = document.getElementById('signupModal');
  const loginBtn = document.getElementById('loginBtn');
  const signupBtn = document.getElementById('signupBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  const closeButtons = document.querySelectorAll('[data-close]');
  const authWelcome = document.getElementById('authWelcome');

  const userStore = {
    get() {
      const raw = localStorage.getItem('rentcar_user');
      return raw ? JSON.parse(raw) : null;
    },
    set(user) {
      localStorage.setItem('rentcar_user', JSON.stringify(user));
    },
    clear() {
      localStorage.removeItem('rentcar_user');
    }
  };

  function updateAuthUI() {
    const user = userStore.get();
    if (user && authWelcome) {
      authWelcome.textContent = `Mirë se erdhe, ${user.name}!`;
      authWelcome.style.display = 'inline-flex';
    } else if (authWelcome) {
      authWelcome.style.display = 'none';
    }
    if (logoutBtn) logoutBtn.style.display = user ? 'inline-flex' : 'none';
    if (loginBtn) loginBtn.style.display = user ? 'none' : 'inline-flex';
    if (signupBtn) signupBtn.style.display = user ? 'none' : 'inline-flex';
  }

  function openModal(modal) {
    if (modal) modal.classList.add('active');
  }

  function closeModal(modal) {
    if (modal) modal.classList.remove('active');
  }

  closeButtons.forEach(btn =>
    btn.addEventListener('click', () => {
      closeModal(loginModal);
      closeModal(signupModal);
    })
  );

  if (loginBtn) loginBtn.addEventListener('click', () => openModal(loginModal));
  if (signupBtn) signupBtn.addEventListener('click', () => openModal(signupModal));
  if (logoutBtn)
    logoutBtn.addEventListener('click', () => {
      userStore.clear();
      updateAuthUI();
    });

  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', e => {
      e.preventDefault();
      const email = loginForm.email.value.trim();
      const password = loginForm.password.value.trim();
      const stored = userStore.get();
      const status = document.getElementById('loginStatus');
      if (!stored) {
        status.textContent = 'Nuk ka përdorues. Regjistrohuni fillimisht.';
        status.className = 'status error';
        return;
      }
      if (stored.email === email && stored.password === password) {
        status.textContent = 'Hyrja u krye me sukses!';
        status.className = 'status success';
        closeModal(loginModal);
        updateAuthUI();
      } else {
        status.textContent = 'Email ose fjalëkalim i pasaktë.';
        status.className = 'status error';
      }
    });
  }

  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', e => {
      e.preventDefault();
      const name = signupForm.name.value.trim();
      const email = signupForm.email.value.trim();
      const password = signupForm.password.value.trim();
      const status = document.getElementById('signupStatus');

      if (!name || !email || !password) {
        status.textContent = 'Ju lutem plotësoni të gjitha fushat.';
        status.className = 'status error';
        return;
      }
      userStore.set({ name, email, password });
      status.textContent = 'Llogaria u krijua. Tani mund të hyni.';
      status.className = 'status success';
      closeModal(signupModal);
      updateAuthUI();
    });
  }

  // Rent/documentation form
  const rentForm = document.getElementById('rentForm');
  const rentSummary = document.getElementById('rentSummary');
  const daysInput = document.getElementById('rentalDays');
  const carSelect = document.getElementById('carSelect');
  const colorSelect = document.getElementById('colorSelect');

  function updatePricePreview() {
    if (!daysInput || !carSelect) return;
    const days = Number(daysInput.value || 0);
    const pricePerDay = Number(carSelect.selectedOptions[0]?.dataset.price || 0);
    const total = Math.max(0, days * pricePerDay);
    const preview = document.getElementById('pricePreview');
    if (preview) preview.textContent = total ? `Totali: €${total.toFixed(2)}` : '';
  }

  if (daysInput) daysInput.addEventListener('input', updatePricePreview);
  if (carSelect) carSelect.addEventListener('change', updatePricePreview);

  if (rentForm) {
    rentForm.addEventListener('submit', e => {
      e.preventDefault();
      const payload = {
        name: rentForm.fullName.value.trim(),
        license: rentForm.license.value.trim(),
        car: rentForm.car.value,
        color: rentForm.color.value,
        pickup: rentForm.pickup.value,
        dropoff: rentForm.dropoff.value,
        days: Number(rentForm.days.value || 0),
        price: Number(rentForm.car.selectedOptions[0]?.dataset.price || 0)
      };
      const total = payload.days * payload.price;
      if (rentSummary) {
        rentSummary.innerHTML = `
          <strong>Rezervimi u ruajt!</strong><br/>
          ${payload.name} do të marrë ${payload.car} (${payload.color}) për ${payload.days} ditë.<br/>
          Totali i parashikuar: €${total.toFixed(2)}.
        `;
        rentSummary.className = 'status success';
      }
      rentForm.reset();
      updatePricePreview();
    });
  }

  // Cars carousel + interactions
  const carousel = document.querySelector('.carousel');
  const track = document.querySelector('.carousel-track');
  const prevBtn = document.getElementById('prevCar');
  const nextBtn = document.getElementById('nextCar');
  let index = 0;

  function updateCarousel() {
    if (!track) return;
    const cards = Array.from(track.children);
    const visible = Math.max(1, Math.floor(track.clientWidth / 280));
    const maxIndex = Math.max(0, cards.length - visible);
    index = Math.min(Math.max(index, 0), maxIndex);
    const offset = index * (cards[0]?.clientWidth + 18 || 0);
    track.style.transform = `translateX(-${offset}px) rotateY(${index * 2}deg)`;
  }

  if (prevBtn)
    prevBtn.addEventListener('click', () => {
      index -= 1;
      updateCarousel();
    });
  if (nextBtn)
    nextBtn.addEventListener('click', () => {
      index += 1;
      updateCarousel();
    });

  window.addEventListener('resize', updateCarousel);
  updateCarousel();

  // Color selection per car card
  document.querySelectorAll('.colors').forEach(group => {
    group.addEventListener('click', e => {
      const dot = e.target.closest('.color-dot');
      if (!dot) return;
      group.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
      const img = group.closest('.card')?.querySelector('.car-img');
      if (img) {
        img.style.boxShadow = `0 0 0 4px ${dot.dataset.color}55`;
      }
    });
  });

  updatePricePreview();
  updateAuthUI();
});

