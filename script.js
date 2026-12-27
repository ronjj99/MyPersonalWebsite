document.addEventListener('DOMContentLoaded', function () {
  const select = document.getElementById('view-select');
  const panels = Array.from(document.querySelectorAll('.panel'));
  const values = new Set(panels.map(panel => panel.dataset.value));
  const mobileLayout = window.matchMedia('(max-width: 860px)');

  function showPanel(value) {
    const selectedValue = values.has(value) ? value : 'self';
    select.value = selectedValue;

    panels.forEach(panel => {
      const isActive = panel.dataset.value === selectedValue;
      panel.classList.toggle('active', isActive);
      panel.hidden = !isActive;
    });

    document.body.classList.remove(
      'design-self',
      'design-projects',
      'design-social'
    );
    document.body.classList.add('design-' + selectedValue);
  }

  function updatePanelLayout() {
    if (mobileLayout.matches) {
      showPanel(select.value);
      return;
    }

    panels.forEach(panel => {
      panel.classList.add('active');
      panel.hidden = false;
    });

    document.body.classList.remove(
      'design-self',
      'design-projects',
      'design-social'
    );
  }

  updatePanelLayout();

  select.addEventListener('change', function (event) {
    if (mobileLayout.matches) {
      showPanel(event.currentTarget.value);
    }
  });

  mobileLayout.addEventListener('change', updatePanelLayout);

  const cursorLight = document.querySelector('.cursor-light');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(pointer: fine)');

  if (cursorLight && finePointer.matches && !reduceMotion.matches) {
    window.addEventListener('pointermove', function (event) {
      cursorLight.style.left = event.clientX + 'px';
      cursorLight.style.top = event.clientY + 'px';
      cursorLight.classList.add('active');
    });

    document.documentElement.addEventListener('mouseleave', function () {
      cursorLight.classList.remove('active');
    });
  }

});
