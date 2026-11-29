const ACCESS_CODE = 'ED270627';
const access = document.querySelector('#access');
const invitation = document.querySelector('#invitation');
const transitionWash = document.querySelector('#transition-wash');
const nameInput = document.querySelector('#name');
const guestsSelect = document.querySelector('#guests');
const singleGuestOnly = ['valentine', 'jason'];
const RSVP_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxB6T3lYpNpCChRQTH6WmZkPDwRJQ55hYIRXYocWJiMAWKDlmouvk2H5vALGyFp3sUq/exec';
const directInvite = new URLSearchParams(window.location.search).get('invite') === 'direct';

if (directInvite) {
  access.classList.add('hidden');
  invitation.classList.remove('hidden', 'pre-reveal');
  invitation.classList.add('revealing');
  window.scrollTo(0, 0);
}

function updateGuestOptions() {
  const names = nameInput.value.toLocaleLowerCase('fr-FR');
  const onlyOne = singleGuestOnly.some((name) => names.includes(name));
  const twoOption = guestsSelect.querySelector('option[value="2"]');
  twoOption.hidden = onlyOne;
  twoOption.disabled = onlyOne;
  if (onlyOne) guestsSelect.value = '1';
}

nameInput.addEventListener('input', updateGuestOptions);
updateGuestOptions();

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
  const form = new FormData(event.currentTarget);
  const response = Object.fromEntries(form.entries());
  const payload = { prenoms: response.name, mairie: response.mairie, domaine: response.domaine, nombre: response.guests, regime: response.dietType, allergies: response.diet, chambre: response.room, message: response.message };
  const responses = JSON.parse(localStorage.getItem('wedding-demo-responses') || '[]');
  responses.push({...response, submittedAt: new Date().toISOString()});
  localStorage.setItem('wedding-demo-responses', JSON.stringify(responses));
  const success = document.querySelector('#success');
  try {
    await fetch(RSVP_ENDPOINT, { method: 'POST', mode: 'no-cors', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify(payload) });
    success.textContent = 'Merci, votre réponse a bien été envoyée.';
    event.currentTarget.reset();
    updateGuestOptions();
  } catch (error) {
    success.textContent = 'La réponse n’a pas pu être envoyée. Réessayez dans un instant.';
  }
});
