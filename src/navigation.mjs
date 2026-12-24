// Hash navigation keeps all modules mounted to preserve in-progress forms.
const menu=document.getElementById('sidebar');
const toggle=document.getElementById('menu-toggle');
const scrim=document.getElementById('nav-scrim');
const groups={dashboard:['lots','production-summary','growth'],lots:['lots'],growth:['growth'],uniformity:['uniformity'],'daily-section':['daily-section'],environment:['environment'],economics:['economics'],market:['market'],genetics:['genetics'],nutrition:['nutrition'],health:['health'],biosecurity:['biosecurity'],housing:['housing'],'history-section':['history-section']};
const labels={dashboard:'Panel principal',lots:'Gestión de lotes',growth:'Curva de crecimiento',uniformity:'Pesajes y uniformidad','daily-section':'Registro diario',environment:'Agua y ambiente',economics:'Economía',market:'Mercado y rentabilidad',genetics:'Genética y razas',nutrition:'Nutrición animal',health:'Sanidad y vacunación',biosecurity:'Bioseguridad',housing:'Infraestructura','history-section':'Historial y copias'};
const mobile=matchMedia('(max-width:900px)');
function syncMenu(){const open=mobile.matches?menu.classList.contains('open'):!document.body.classList.contains('nav-collapsed');toggle.setAttribute('aria-expanded',String(open));menu.inert=!open;scrim.hidden=!(mobile.matches&&open);document.body.classList.toggle('mobile-menu-open',mobile.matches&&open);}
function closeMobile(){menu.classList.remove('open');syncMenu();}
function route(){const id=location.hash.slice(1),page=Object.hasOwn(groups,id)?id:'dashboard';for(const s of document.querySelectorAll('main > section'))s.hidden=!groups[page].includes(s.id);
 document.getElementById('page-title').textContent=labels[page];document.title=labels[page]+' | AgroPrecision Open';document.body.dataset.page=page;for(const a of menu.querySelectorAll('a[href^="#"]')){const current=a.getAttribute('href')==='#'+page;a.classList.toggle('active',current);if(current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}closeMobile();window.scrollTo(0,0);}
toggle.addEventListener('click',()=>{if(mobile.matches)menu.classList.toggle('open');else document.body.classList.toggle('nav-collapsed');syncMenu();});
menu.addEventListener('click',e=>{if(e.target.closest('a')){closeMobile();if(mobile.matches)toggle.focus({preventScroll:true});}});
scrim.addEventListener('click',()=>{closeMobile();toggle.focus();});
mobile.addEventListener('change',closeMobile);
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&mobile.matches&&menu.classList.contains('open')){closeMobile();toggle.focus();}});
const top=document.querySelector('.topbar');if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>document.documentElement.style.setProperty('--actual-top-height',top.offsetHeight+'px')).observe(top);
window.addEventListener('hashchange',route);route();
