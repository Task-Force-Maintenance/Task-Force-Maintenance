(function () {
  var NUMBER = '+18438559673';
  var $ = function (s) { return document.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* The estimate list is remembered in this browser so it follows you between pages. */
  function load(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v === null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
  }
  var picked = load('tfm-list', []);
  if (!Array.isArray(picked)) picked = [];

  var form = $('#request');
  var rental = 'a rental or investment property';
  if (location.hash === '#rental') save('tfm-property', rental);

  function message() {
    var name = $('#f-name').value.trim(), town = $('#f-town').value.trim(),
        notes = $('#f-notes').value.trim(), type = $('#f-type').value;
    var lines = ['Hi Task Force, ' + (name ? 'this is ' + name + '. ' : '') + "I'd like a free estimate."];
    if (picked.length) lines.push('', 'I need:', picked.map(function (t) { return '- ' + t; }).join('\n'));
    lines.push('', 'The property is ' + type + (town ? ' in ' + town : '') + '.');
    if (notes) lines.push(notes);
    return lines.join('\n');
  }

  function render() {
    all('[data-task]').forEach(function (b) {
      var on = picked.indexOf(b.dataset.task) > -1;
      b.setAttribute('aria-pressed', on);
      if (b.classList.contains('add')) b.textContent = on ? 'Added to estimate' : 'Add to estimate';
    });
    all('.count').forEach(function (c) { c.textContent = picked.length ? '(' + picked.length + ')' : ''; });
    if (form) {
      var msg = message();
      $('#bubble').textContent = msg;
      $('#send').href = 'sms:' + NUMBER + '?&body=' + encodeURIComponent(msg);
    }
  }

  all('[data-task]').forEach(function (b) {
    b.addEventListener('click', function () {
      var i = picked.indexOf(b.dataset.task);
      if (i > -1) picked.splice(i, 1); else picked.push(b.dataset.task);
      save('tfm-list', picked);
      render();
    });
  });

  if (form) {
    $('#f-type').value = location.hash === '#rental' ? rental : load('tfm-property', 'my home');
    if (!$('#f-type').value) $('#f-type').selectedIndex = 0;
    all('#request input, #request select, #request textarea').forEach(function (f) {
      f.addEventListener('input', render);
      f.addEventListener('change', function () { save('tfm-property', $('#f-type').value); render(); });
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    $('#copy').addEventListener('click', function () {
      var btn = this;
      var done = function (t) { btn.textContent = t; setTimeout(function () { btn.textContent = 'Copy message'; }, 2000); };
      var select = function () {
        var r = document.createRange(); r.selectNodeContents($('#bubble'));
        var s = getSelection(); s.removeAllRanges(); s.addRange(r); done('Selected, now copy it');
      };
      if (navigator.clipboard) navigator.clipboard.writeText(message()).then(function () { done('Message copied'); }, select);
      else select();
    });
  }

  /* mobile menu */
  var menu = $('.menu-btn'), nav = $('#nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    menu.textContent = open ? 'Close' : 'Menu';
  }
  menu.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* work page: filters and photo viewer */
  all('[data-filter]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.dataset.filter;
      all('[data-filter]').forEach(function (c) { c.setAttribute('aria-pressed', c === chip); });
      all('.shot').forEach(function (s) { s.hidden = f !== 'all' && s.dataset.kind !== f; });
    });
  });

  var viewer = $('#viewer');
  if (viewer) {
    var current = 0, list = [];
    var show = function (i) {
      current = (i + list.length) % list.length;
      var img = list[current].querySelector('img'), big = viewer.querySelector('img');
      big.src = img.src; big.alt = img.alt;
      viewer.querySelector('p').textContent = list[current].textContent.trim();
    };
    all('.shot').forEach(function (s) {
      s.addEventListener('click', function () {
        list = all('.shot').filter(function (x) { return !x.hidden; });
        show(list.indexOf(s));
        viewer.showModal();
      });
    });
    $('#prev').addEventListener('click', function () { show(current - 1); });
    $('#next').addEventListener('click', function () { show(current + 1); });
    $('#close').addEventListener('click', function () { viewer.close(); });
    viewer.addEventListener('click', function (e) { if (e.target === viewer) viewer.close(); });
    viewer.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
  }

  render();
  window.addEventListener('pageshow', function () { picked = load('tfm-list', picked); render(); });
})();
