const modal = document.querySelector('dialog');
if (modal) {
  const filters = document.querySelectorAll('#filters button');
  filters.forEach((button, index) => button.onclick = () => {
    filters.forEach(item => item.setAttribute('aria-pressed', item === button));
    document.querySelectorAll('article').forEach(item => {
      item.hidden = index !== 0 && Boolean(item.querySelector('.vertical')) !== (index === 2);
    });
  });
  document.querySelectorAll('.film').forEach(button => button.onclick = () => {
    const player = document.createElement('iframe');
    player.src = 'https://www.youtube.com/embed/' + button.dataset.id + '?autoplay=1&playsinline=1';
    player.title = button.getAttribute('aria-label');
    player.allow = 'autoplay; fullscreen';
    if (button.classList.contains('vertical')) player.className = 'portrait';
    modal.querySelector('div').replaceChildren(player);
    modal.querySelector('a').href = 'https://youtu.be/' + button.dataset.id;
    modal.showModal();
  });
  modal.querySelector('button').onclick = () => modal.close();
  modal.onclose = () => modal.querySelector('div').replaceChildren();
}
const form = document.querySelector('form');
if (form) {
  const select = form.elements.service;
  select.value = new URLSearchParams(location.search).get('style') || '';
  if (select.selectedIndex < 0) select.selectedIndex = 0;
  form.onsubmit = event => {
    event.preventDefault();
    const fields = new FormData(form);
    form.querySelector('output').textContent = ['Preview only · Nothing sent', fields.get('name'),fields.get('email'), select.selectedOptions[0].text, fields.get('phone'), fields.get('message')].filter(Boolean).join('\n');
  };
  form.querySelector('button').disabled = false;
}

// Use only the six portfolio IDs. No request is made for an unknown query.
if (form) {
  const select = form.elements.service;
  const choice = document.getElementById('choice');
  function showChoice() {
    const image = choice.querySelector('img');
    form.querySelector('output').textContent = '';
    choice.hidden = !select.value;
    image.parentElement.dataset.preview = select.value;
    if (!select.value) {
      image.removeAttribute('src');
      return;
    }
    const vertical = select.selectedIndex > 3;
    image.src = 'https://img.youtube.com/vi/' + select.value + (vertical ? '/hqdefault.jpg' : '/maxresdefault.jpg');
    image.classList.toggle('portrait', vertical);
    choice.querySelector('strong').textContent = select.selectedOptions[0].text;
  }
  select.addEventListener('change', showChoice);
  form.addEventListener('input', () => form.querySelector('output').textContent = '');
  showChoice();
}
