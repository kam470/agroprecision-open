// Hash navigation keeps all modules mounted to preserve in-progress forms.
const menu=document.getElementById('sidebar');
const toggle=document.getElementById('menu-toggle');
const groups={dashboard:['lots','production-summary','growth'],lots:['lots'],growth:['growth'],'daily-section':['daily-section'],environment:['environment'],economics:['economics'],genetics:['genetics'],nutrition:['nutrition'],health:['health'],biosecurity:['biosecurity'],housing:['housing'],'history-section':['history-section']};
const labels={dashboard:'Panel principal',lots:'Gestión de lotes',growth:'Curva de crecimiento','daily-section':'Registro diario',environment:'Agua y ambiente',economics:'Economía',genetics:'Genética y razas',nutrition:'Nutrición animal',health:'Sanidad y vacunación',biosecurity:'Bioseguridad',housing:'Infraestructura','history-section':'Historial y copias'};
function closeMobile(){menu.classList.remove('open');toggle.setAttribute('aria-expanded','false');}
function route(){const id=location.hash.slice(1),page=Object.hasOwn(groups,id)?id:'dashboard';for(const s of document.querySelectorAll('main > section'))s.hidden=!groups[page].includes(s.id);
 document.getElementById('page-title').textContent=labels[page];for(const a of menu.querySelectorAll('a[href^="#"]')){const current=a.getAttribute('href')==='#'+page;a.classList.toggle('active',current);if(current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}closeMobile();window.scrollTo(0,0);}
toggle.addEventListener('click',()=>{if(matchMedia('(max-width:900px)').matches){const open=menu.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));}else{const collapsed=document.body.classList.toggle('nav-collapsed');toggle.setAttribute('aria-expanded',String(!collapsed));}});
menu.addEventListener('click',e=>{if(e.target.closest('a'))closeMobile();});
window.addEventListener('hashchange',route);route();
