(()=>{'use strict';const url='https://maxsafrutin.github.io/vizitka-/';const full=`Здравствуйте! Это Максим Сафрутин, менеджер по продажам HAVAL.\n\nОставляю свою визитку с контактами, мессенджерами и адресом автосалона. Буду рад помочь с выбором автомобиля HAVAL!\n\n${url}`;const sms='Здравствуйте! Это Максим Сафрутин, менеджер по продажам HAVAL. Мой номер для связи: +7 (927) 265-17-77. Буду рад помочь с выбором автомобиля HAVAL!';const d=document.querySelector('#shareDialog'),open=document.querySelector('#shareBtn'),close=document.querySelector('#closeShare'),toast=document.querySelector('#toast');let timer,focus;document.querySelector('#sharePreview').textContent=full;document.querySelector('#sendSms').href=`sms:?&body=${encodeURIComponent(sms)}`;function say(t){clearTimeout(timer);toast.textContent=t;toast.hidden=false;timer=setTimeout(()=>toast.hidden=true,2400)}async function copy(t,m){try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.append(a);a.select();document.execCommand('copy');a.remove()}say(m)}function show(){focus=document.activeElement;document.body.classList.add('modalOpen');if(d.showModal)d.showModal();else{d.open=true;d.classList.add('fallback')}close.focus()}function hide(){document.body.classList.remove('modalOpen');if(d.close)d.close();else d.open=false;d.classList.remove('fallback');focus?.focus()}open.addEventListener('click',show);close.addEventListener('click',hide);d.addEventListener('cancel',e=>{e.preventDefault();hide()});
document.querySelector('#nativeShare').addEventListener('click', async () => {
  if (navigator.share) {
    try {
      // The message already contains the URL. A separate URL can become a second message.
      await navigator.share({ text: full });
      hide();
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  copy(full, 'Текст и ссылка скопированы');
});
document.querySelector('#copyShare').addEventListener('click', () => copy(full, 'Текст и ссылка скопированы'));
document.querySelector('#copySms').addEventListener('click', () => copy(sms, 'Текст SMS скопирован'));
})();
