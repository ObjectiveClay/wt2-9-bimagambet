// Ask for confirmation before forms with data-confirm are sent
document.querySelectorAll('form[data-confirm]').forEach((form) => {
  form.addEventListener('submit', (event) => {
    if (!confirm(form.dataset.confirm)) event.preventDefault();
  });
});

// Calculator: the dog size is needed only for dogs
const species = document.querySelector('#species');
const size = document.querySelector('#size');
if (species && size && document.querySelector('form[action="/calculator"]')) {
  const sync = () => {
    size.required = species.value === 'dog';
    size.disabled = species.value === 'cat';
  };
  species.addEventListener('change', sync);
  sync();
}
