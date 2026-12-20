(() => {
    'use strict';
    const id = 115222800;
    const key = 'baltresurs.analytics.v1';
    const lifetime = 180 * 86400000;
    let allowed = false;
    let loading = false;
    let ready = false;
    let active = false;

    function apply(choice) {
        allowed = choice === 'yes';
        if (!allowed && active) {
            window.ym(id, 'destruct');
            active = false;
        }
        if (!allowed || active || loading) return;
        if (ready) {
            window.ym(id, 'init', {
                trackLinks: true, accurateTrackBounce: true, webvisor: false, clickmap: false
            });
            active = true;
            return;
        }
        loading = true;
        window.ym = window.ym || function () {
            (window.ym.a = window.ym.a || []).push(arguments);
        };
        window.ym.l = Date.now();
        const script = document.createElement('script');
        script.src = 'https://mc.yandex.ru/metrika/tag.js';
        script.onload = () => {
            loading = false;
            ready = true;
            if (allowed) apply('yes');
        };
        script.onerror = () => {
            loading = false;
            script.remove();
        };
        document.head.append(script);
    }

    function init() {
        const banner = document.createElement('section');
        banner.id = 'analytics-choice';
        banner.setAttribute('aria-label', 'Статистика посещений');
        banner.innerHTML = `
            <p>Разрешить Яндекс Метрике использовать cookies для статистики посещений?
            Выбор можно изменить внизу страницы.</p>
            <div><button type="button" value="no">Без аналитики</button>
            <button type="button" value="yes">Разрешить</button></div>`;
        const settings = document.createElement('button');
        settings.type = 'button';
        settings.id = 'analytics-settings';
        settings.textContent = 'Настройки cookies';
        settings.setAttribute('aria-controls', banner.id);
        document.querySelector('.bottom-cont-2').append(settings);
        document.body.append(banner);

        // The fixed-width site can extend beyond the visible phone screen.
        const viewport = window.visualViewport;
        function positionBanner() {
            if (!viewport || banner.hidden) return;
            banner.style.left = (viewport.offsetLeft + 14) + 'px';
            banner.style.bottom = (innerHeight - viewport.offsetTop - viewport.height + 14) + 'px';
            banner.style.maxWidth = Math.max(0, viewport.width - 28) + 'px';
            banner.style.maxHeight = Math.max(0, viewport.height - 28) + 'px';
        }
        function display(open) {
            if (viewport) {
                const listen = open ? 'addEventListener' : 'removeEventListener';
                viewport[listen]('scroll', positionBanner);
                viewport[listen]('resize', positionBanner);
            }
            banner.hidden = !open;
            positionBanner();
            settings.setAttribute('aria-expanded', String(open));
        }
        function restore() {
            let choice = null;
            try {
                const saved = JSON.parse(localStorage.getItem(key));
                if (saved && saved.until > Date.now() && ['yes','no'].includes(saved.choice)) choice = saved.choice;
            } catch {}
            display(!choice);
            apply(choice);
        }
        settings.onclick = () => {
            display(true);
            banner.querySelector('button').focus({preventScroll:true});
        };
        for (const button of banner.querySelectorAll('button')) {
            button.onclick = () => {
                const choice = button.value;
                try {
                    localStorage.setItem(key, JSON.stringify({choice, until: Date.now() + lifetime}));
                } catch {}
                display(false);
                apply(choice);
            };
        }
        window.addEventListener('storage', event => {
            if (event.key === key || event.key === null) restore();
        });
        window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
        restore();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
