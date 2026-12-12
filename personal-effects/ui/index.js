const form = document.querySelector('#filters');
const category = document.querySelector('#category');
form.hidden = false;
function filter() {
  for (const section of document.querySelectorAll('[data-section]')) {
    section.classList.toggle('filtered', !!category.value && section.id !== category.value);
  }
}
category.addEventListener('change', filter);
function showAll() {
  category.value = '';
  filter();
}
document.querySelector('.contents').addEventListener('click', showAll);
window.addEventListener('hashchange', showAll);
