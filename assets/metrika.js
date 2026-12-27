// Yandex Metrika for the contact card, schedule and car comparison.
(() => {
  'use strict';
  const id = 115953089;
  (function(m,e,t,r,i,k,a){
    m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
    m[i].l=1*new Date();
    for (var j=0;j<document.scripts.length;j++) if(document.scripts[j].src===r) return;
    k=e.createElement(t); a=e.getElementsByTagName(t)[0]; k.async=1; k.src=r;
    a.parentNode.insertBefore(k,a);
  })(window,document,'script','https://mc.yandex.ru/metrika/tag.js?id=115953089','ym');

  window.ym(id, 'init', {ssr:true, webvisor:true, clickmap:true, ecommerce:"dataLayer",
    referrer:document.referrer, url:location.href, accurateTrackBounce:true, trackLinks:true});

  const actions = [
    ['a[href^="tel:"]','phone_click','Звонок'],
    ['a[href^="https://t.me/"]','telegram_click','Telegram'],
    ['a[href^="https://max.ru/"]','max_click','MAX'],
    ['a[href="contact.vcf"]','save_contact','Сохранить контакт'],
    ['#shareBtn','share_open','Поделиться'],
    ['#copyShare','copy_link','Копировать визитку'],
    ['a[href="schedule.html"]','schedule_open','График'],
    ['#book','meeting_open','Договориться о встрече'],
    ['[data-panel="routePanel"]','route_open','Как добраться'],
    ['a[href^="https://yandex.ru/maps"]','route_yandex','Яндекс Карты'],
    ['a[href^="https://2gis.ru/"]','route_2gis','2ГИС'],
    ['a[href="./compare/"]','compare_open','Сравнить HAVAL']
  ];
  document.addEventListener('click', event => {
    const el = event.target.closest('a,button');
    if (!el || el.disabled) return;
    let action = actions.find(([selector]) => el.matches(selector));
    const details = {};
    if (el.dataset.model) {
      action = [null,'model_select','Выбор модели'];
      details['Модель'] = el.dataset.model;
    } else if (el.matches('button.trim[data-id]') && typeof cars !== 'undefined') {
      const car = cars[Number(el.dataset.id)];
      if (!car) return;
      action = [null,'trim_select','Выбор комплектации'];
      details['Комплектация'] = [car.model, car.grade, car.sub].filter(Boolean).join(' · ');
    }
    if (!action) return;
    window.ym(id,'params',{'Действие':action[2], ...details});
    window.ym(id,'reachGoal',action[1]);
  },true);
})();
