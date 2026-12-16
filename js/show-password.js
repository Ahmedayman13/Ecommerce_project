// "Show password" checkbox: switches every password field on the page
// between hidden (type="password") and visible (type="text").
//
// The { } block keeps these names private to this file, so they can't clash
// with variables of the same name in login.js or register.js.
{
  const checkbox = document.querySelector('[data-toggle-password]');
  const fields = document.querySelectorAll('[data-password-field]');

  if (checkbox) {
    checkbox.addEventListener('change', () => {
      const type = checkbox.checked ? 'text' : 'password';
      fields.forEach((field) => {
        field.type = type;
      });
    });
  }
}
