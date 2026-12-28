const ACCESS_CODE = 'ED270627';
const access = document.querySelector('#access');
const invitation = document.querySelector('#invitation');
const transitionWash = document.querySelector('#transition-wash');
const nameInput = document.querySelector('#name');
const nameError = document.querySelector('#name-error');
const rsvpConfirmation = document.querySelector('#rsvp-confirmation');
const closeRsvpConfirmation = document.querySelector('#close-rsvp-confirmation');
const blockedNames = new Set(['thibault', 'thibaud']);
const RSVP_EMAIL_ENDPOINT = 'https://www.cocolapralinepatisserie.com/api/send-wedding-rsvp';
const directInvite = new URLSearchParams(window.location.search).get('invite') === 'direct';
document.documentElement.classList.add('reveal-enabled');

function sendRsvpByEmail(payload) {
  return fetch(RSVP_EMAIL_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then(async (response) => {
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.ok) {
      throw new Error(result.error || 'Échec de l’envoi de l’email');
    }
    return result;
  });
}

if (directInvite) {
  access.classList.add('hidden');
  invitation.classList.remove('hidden', 'pre-reveal');
  invitation.classList.add('revealing');
  window.scrollTo(0, 0);
}

const revealItems = document.querySelectorAll('.reveal-on-scroll');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

document.querySelector('#access-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#access-code');
  const error = document.querySelector('#access-error');
  if (input.value.trim().toUpperCase() === ACCESS_CODE) {
    access.classList.add('opening');
    window.setTimeout(() => {
      transitionWash.classList.add('active');
      access.classList.add('leaving');
      invitation.classList.remove('hidden');
      invitation.classList.add('pre-reveal');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          invitation.classList.add('revealing');
          window.setTimeout(() => transitionWash.classList.remove('active'), 650);
        });
      });
    }, 2350);
    window.setTimeout(() => {
      access.classList.add('hidden');
      window.scrollTo(0, 0);
    }, 3000);
  } else {
    error.textContent = 'Code incorrect. Vérifiez votre invitation.';
    input.select();
  }
});
document.querySelector('#rsvp-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const rsvpForm = event.currentTarget;
  const form = new FormData(rsvpForm);
  const response = Object.fromEntries(form.entries());
  const normalizedName = (response.name || '').trim().toLocaleLowerCase('fr-FR');
  if (blockedNames.has(normalizedName)) {
    nameError.textContent = 'Ce prénom ne figure pas dans la liste des invités. Veuillez contacter Elioth et Dana.';
    nameInput.focus();
    return;
  }
  nameError.textContent = '';
  const payload = { prenoms: response.name, mairie: response.mairie, domaine: response.domaine, nombre: 1, regime: response.dietType, allergies: response.diet, chambre: response.room, message: response.message };
  const responses = JSON.parse(localStorage.getItem('wedding-demo-responses') || '[]');
  responses.push({...response, nombre: 1, submittedAt: new Date().toISOString()});
  localStorage.setItem('wedding-demo-responses', JSON.stringify(responses));
  const success = document.querySelector('#success');
  try {
    await sendRsvpByEmail(payload);
    if (success) success.textContent = 'Merci, votre réponse a bien été envoyée.';
    rsvpForm.reset();
    if (rsvpConfirmation) {
      rsvpConfirmation.hidden = false;
      if (closeRsvpConfirmation) closeRsvpConfirmation.focus();
    }
  } catch (error) {
    console.error(error);
    if (success) success.textContent = 'La réponse n’a pas pu être envoyée. Réessayez dans un instant.';
  }
});

if (closeRsvpConfirmation && rsvpConfirmation) {
  closeRsvpConfirmation.addEventListener('click', () => {
    rsvpConfirmation.hidden = true;
  });

  rsvpConfirmation.addEventListener('click', (event) => {
    if (event.target === rsvpConfirmation) {
      rsvpConfirmation.hidden = true;
    }
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !rsvpConfirmation.hidden) {
    rsvpConfirmation.hidden = true;
  }
});
