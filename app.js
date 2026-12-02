const contacts = window.teamContacts;
const form = document.querySelector('#contact-form');
const submitButton = form.querySelector('button[type="submit"]');
const formHelp = document.querySelector('#form-help');
const status = form.querySelector('.form-status');
const fields = [...form.querySelectorAll('input, textarea')];

const contactLinks = {
  email: { href: `mailto:${contacts.email}`, label: contacts.email },
  phone: { href: `tel:${contacts.phone}`, label: contacts.phoneLabel },
  telegram: { href: contacts.telegram },
  vk: { href: contacts.vk },
};

for (const link of document.querySelectorAll('[data-contact]')) {
  const { href, label } = contactLinks[link.dataset.contact];
  link.href = href;
  if (label) link.textContent = label;
}

if (!contacts.demo) {
  document.querySelector('[data-demo-only]').hidden = true;
  submitButton.textContent = 'Открыть письмо';
  formHelp.textContent = 'Сообщение откроется в почтовом приложении.';
}

function checkField(field) {
  const value = field.value.trim();
  const valid = value !== '' && (field.type !== 'email' || (value.includes('@') && field.validity.valid));
  const error = document.getElementById(field.getAttribute('aria-describedby'));

  error.hidden = valid;
  if (valid) {
    field.removeAttribute('aria-invalid');
  } else {
    field.setAttribute('aria-invalid', 'true');
  }
  return valid;
}

for (const field of fields) {
  field.addEventListener('input', () => {
    status.textContent = '';
    if (field.hasAttribute('aria-invalid')) checkField(field);
  });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  status.textContent = '';
  const invalidFields = fields.filter((field) => !checkField(field));

  if (invalidFields.length) {
    invalidFields[0].focus();
    return;
  }

  if (contacts.demo) {
    status.textContent = 'Поля заполнены верно. Сейчас включён демонстрационный режим.';
    return;
  }

  const data = new FormData(form);
  const subject = encodeURIComponent('Сообщение с сайта «Шейхи ГУАПа»');
  const body = encodeURIComponent(`Имя: ${data.get('name').trim()}\nEmail: ${data.get('email').trim()}\n\n${data.get('message').trim()}`);

  status.textContent = 'Отправьте подготовленное письмо из своего почтового приложения.';
  window.location.href = `mailto:${contacts.email}?subject=${subject}&body=${body}`;
});

form.noValidate = true;
submitButton.disabled = false;

const navigationLinks = [...document.querySelectorAll('.navigation a')];
const sections = navigationLinks.map((link) => document.querySelector(link.hash));

function updateNavigation() {
  const headerBottom = document.querySelector('.site-header').offsetHeight;
  const readingLine = Math.max(headerBottom + 40, window.innerHeight * .38);
  const atPageEnd = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight;
  const currentSection = atPageEnd ? sections.at(-1) :
    sections.findLast((section) => section.getBoundingClientRect().top <= readingLine) ?? sections[0];

  for (const link of navigationLinks) {
    if (link.hash === `#${currentSection.id}`) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);
updateNavigation();
