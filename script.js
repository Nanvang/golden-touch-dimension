// Set the confirmed WhatsApp business number (country code + digits only).
const WHATSAPP_NUMBER = '2348126376023';
const menu = document.querySelector('.menu');
const nav = document.querySelector('#site-nav');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation')}
menu.addEventListener('click',()=>{const isOpen=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(isOpen));menu.setAttribute('aria-label',isOpen?'Close navigation':'Open navigation')});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus()}});
const select=document.querySelector('#service'), status=document.querySelector('#contact-status'), form=document.querySelector('#enquiry');
document.querySelectorAll('[data-service]').forEach(a=>a.addEventListener('click',()=>{select.value=a.dataset.service}));
const hasNumber=/^[1-9][0-9]{7,14}$/.test(WHATSAPP_NUMBER);
if(hasNumber){status.textContent='Your message opens in WhatsApp. You can review it before sending.'}
else{document.querySelector('#send').disabled=true;}
form.addEventListener('submit',e=>{e.preventDefault();if(!hasNumber)return;const message=document.querySelector('#message').value.trim();const text='Hello Golden Touch Dimension, I am interested in '+select.value+'.'+(message?'\n\n'+message:'');window.location.href='https://wa.me/'+WHATSAPP_NUMBER+'?text='+encodeURIComponent(text)});
// The book catalogue, cart and bulk orders are handled in shop.js (data in books-data.js).
document.querySelector('#year').textContent=new Date().getFullYear();
