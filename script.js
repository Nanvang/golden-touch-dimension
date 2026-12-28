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
// Book editions confirmed against the founder's seven supplied covers.
const bookTitle = 'A Complete Guide to Good Pronunciation';
const BOOKS = [
  { title: bookTitle, grade: 'Nursery 1', cover: 'assets/books/nursery-1.jpg' },
  { title: bookTitle, grade: 'Nursery 2', cover: 'assets/books/nursery-2.jpg' },
  { title: bookTitle, grade: 'Grade 1', cover: 'assets/books/grade-1.jpg' },
  { title: bookTitle, grade: 'Grade 2', cover: 'assets/books/grade-2.jpg' },
  { title: bookTitle, grade: 'Grade 3', cover: 'assets/books/grade-3.jpg' },
  { title: bookTitle, grade: 'Grade 4', cover: 'assets/books/grade-4.jpg' },
  { title: bookTitle, grade: 'Grade 5', cover: 'assets/books/grade-5.jpg' }
];
const booksList = document.querySelector('#books-list');
if(BOOKS.length){
  document.querySelector('#books-empty').hidden=true;
  BOOKS.forEach(book=>{
    const card=document.createElement('article');card.className='book-item';
    if(book.cover){const img=document.createElement('img');img.src=book.cover;img.alt=book.title+' — '+book.grade+' cover';img.loading='lazy';img.decoding='async';card.append(img)}
    const title=document.createElement('h3');title.textContent=book.title;card.append(title);
    const grade=document.createElement('p');grade.className='grade';grade.textContent=book.grade;card.append(grade);
    if(book.description){const desc=document.createElement('p');desc.textContent=book.description;card.append(desc)}
    const link=document.createElement('a');link.className='button whatsapp';link.href='https://wa.me/'+WHATSAPP_NUMBER+'?text='+encodeURIComponent('Hello Golden Touch Dimension, I am interested in '+book.title+' ('+book.grade+').');link.target='_blank';link.rel='noopener noreferrer';const icon=document.querySelector('.whatsapp-contact svg');if(icon)link.append(icon.cloneNode(true));link.append(document.createTextNode('Enquire on WhatsApp'));link.setAttribute('aria-label','Enquire about '+book.title+', '+book.grade+', on WhatsApp');card.append(link);
    booksList.append(card);
  });
}
document.querySelector('#year').textContent=new Date().getFullYear();
