const form = document.querySelector('#request-form');
const feedback = document.querySelector('#feedback');
const pickup = document.querySelector('#pickup');
const returnDate = document.querySelector('#return');
const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
pickup.min = localToday;
returnDate.min = localToday;

function setError(id, message) {
  const element = document.getElementById(id);
  const error = document.getElementById(`${id}-error`);
  if (error) error.textContent = message;
  if (element) {
    element.setAttribute('aria-invalid', message ? 'true' : 'false');
    element.closest('.field')?.classList.toggle('invalid', Boolean(message));
  }
}

function clearFeedback() {
  feedback.hidden = true;
  feedback.classList.remove('error');
  feedback.replaceChildren();
}

form.addEventListener('change', event => {
  if (event.target.name === 'gear') {
    const chosen = [...form.querySelectorAll('input[name="gear"]:checked')];
    if (chosen.length > 3) {
      event.target.checked = false;
      setError('gear', 'That’s the limit of 3 items per request.');
    } else {
      setError('gear', chosen.length ? '' : 'Choose at least one item.');
    }
  }
  if (event.target === pickup) returnDate.min = pickup.value || localToday;
});

form.addEventListener('input', event => {
  if (event.target.id && document.getElementById(`${event.target.id}-error`)) setError(event.target.id, '');
  if (event.target === pickup && event.target.value) returnDate.min = event.target.value;
});

form.addEventListener('submit', event => {
  event.preventDefault();
  clearFeedback();
  const data = new FormData(form);
  const chosen = data.getAll('gear');
  const name = String(data.get('name') || '').trim();
  const email = String(data.get('email') || '').trim();
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const values = { name, email, event: data.get('event'), pickup: data.get('pickup'), return: data.get('return') };
  const errors = {
    name: name ? '' : 'Please enter your name.',
    email: emailValid ? '' : 'Enter a valid email address.',
    event: values.event ? '' : 'Choose what you’re gathering for.',
    pickup: values.pickup ? '' : 'Choose a pickup date.',
    return: values.return ? '' : 'Choose a return date.'
  };
  Object.entries(errors).forEach(([id, message]) => setError(id, message));
  const gearError = !chosen.length ? 'Choose at least one item.' : chosen.length > 3 ? 'Choose no more than 3 items.' : '';
  setError('gear', gearError);
  if (!errors.pickup && values.pickup < localToday) errors.pickup = 'Pickup date can’t be in the past.';
  if (errors.pickup) setError('pickup', errors.pickup);
  if (!errors.return && !errors.pickup && values.return <= values.pickup) {
    errors.return = 'Return date must be after your pickup date.';
    setError('return', errors.return);
  }
  if (Object.values(errors).some(Boolean) || gearError) {
    const firstError = form.querySelector('[aria-invalid="true"]');
    feedback.classList.add('error');
    feedback.innerHTML = '<strong>Almost there.</strong>Please check the highlighted fields and try again.';
    feedback.hidden = false;
    feedback.focus();
    firstError?.focus({ preventScroll: true });
    firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  const heading = document.createElement('strong');
  heading.textContent = `Thanks, ${name} — your request is ready for review.`;
  const details = document.createElement('div');
  details.textContent = `We’ll follow up at ${email}. You requested ${chosen.join(', ')} for ${values.event.toLowerCase()}, from ${values.pickup} through ${values.return}.`;
  const note = String(data.get('notes') || '').trim();
  feedback.append(heading, details);
  if (note) {
    const noteLine = document.createElement('div');
    noteLine.textContent = `Your note: ${note}`;
    feedback.append(noteLine);
  }
  feedback.hidden = false;
  feedback.focus();
});
