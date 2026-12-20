(function () {
    'use strict';

    var iconUrl = new URL('../../../images/map_icon.png', document.currentScript.src).href;

  function protectMap(container, map) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'map-activate';
    const hint = document.createElement('span');
    hint.textContent = 'Нажмите для управления картой';
    button.append(hint);
    button.setAttribute('aria-label', hint.textContent + ' — ' + (map.title || map.dataset.place));
    container.classList.add('map-gate');
    container.append(button);
    map.inert = true;
    button.addEventListener('click', () => {
      button.hidden = true;
      map.inert = false;
      map.focus({preventScroll: true});
    });
    function lockOutside(event) {
      if (button.hidden && !container.contains(event.target)) {
        map.inert = true;
        button.hidden = false;
      }
    }
    document.addEventListener('pointerdown', lockOutside);
    document.addEventListener('focusin', lockOutside);
  }

  let api;
  function loadMaps() {
    if (!api) {
      api = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU';
        script.onload = () => window.ymaps ? window.ymaps.ready(() => resolve(window.ymaps)) : reject();
        script.onerror = reject;
        document.head.append(script);
      });
    }
    return api;
  }

  const nearby = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      nearby.unobserve(target);
      loadMaps().then(maps => renderMap(target, maps)).catch(() => {
        // The original directions link stays usable when Yandex is unavailable.
      });
    }
  }, {rootMargin: '650px 0px'});
  document.querySelectorAll('.spb-webmaster[data-coordinates]').forEach(el => nearby.observe(el));

  function renderMap(container, maps) {
    var center = container.dataset.coordinates.split(',').map(Number);
    var fallback = container.querySelector('.static-map-link');

    try {
        var map = new maps.Map(container, {
            center: center,
            zoom: 16,
            controls: ['fullscreenControl']
        });
        map.behaviors.disable('scrollZoom');
        map.geoObjects.add(new maps.Placemark(center, {
            balloonContent: container.dataset.place
        }, {
            iconLayout: 'default#image',
            iconImageHref: iconUrl,
            iconImageSize: [67, 66],
            iconImageOffset: [0, 0]
        }));
        fallback.remove();
        container.tabIndex = -1;
        protectMap(container.parentElement, container);
    } catch (error) {
        // Keep the directions link available if the map service cannot render.
        if (!container.contains(fallback)) {
            container.append(fallback);
        }
    }
  }
})();
