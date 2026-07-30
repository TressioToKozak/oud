// Najczęściej edytowane dane turnieju są zebrane w tym obiekcie.
const CONFIG = { tournamentStart: '2026-08-16T18:00:00+02:00', teamLimit: 16 };
const roles = ['TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT'];
const sampleTeams = [
  {name:'Nova Vulpes',tag:'NV',status:'accepted',captain:'Volpe',players:['Volpe','Leśnik42','Ardent','Kropla','Mako'],color:'cyan'},
  {name:'Vistula Five',tag:'VF',status:'accepted',captain:'Rzeka',players:['Szczyt','Bór','Rzeka','Flara','Kotwica'],color:'violet',reserve:'Wisła'},
  {name:'Night Ravens',tag:'NR',status:'accepted',captain:'Noctis',players:['Claw','Shade','Noctis','Fletch','Moon'],color:'cyan'},
  {name:'Wawel Guard',tag:'WG',status:'accepted',captain:'Smok',players:['Baszta','Smok','Goniec','Iskra','Tarcza'],color:'gold'},
  {name:'Baltic Storm',tag:'BST',status:'pending',captain:'Sztorm',players:['Fala','Bosman','Sztorm','Bryza','Port'],color:'violet'}
];
const statusLabels={accepted:'Zaakceptowana',pending:'Oczekuje na weryfikację',reserve:'Lista rezerwowa',rejected:'Odrzucona'};
const faq=[['Czy udział jest bezpłatny?','Tak. Udział w przykładowej edycji OUD jest bezpłatny.'],['Jaki jest limit rang?','Nie obowiązuje limit rang. Drużyny powinny jednak podać aktualne nicki wszystkich zawodników.'],['Czy można zmienić zawodnika po zgłoszeniu?','Do końca zapisów kapitan może zgłosić zmianę administracji. Po losowaniu grup zmiana jest możliwa wyłącznie w wyjątkowej sytuacji.'],['Co zrobić, gdy przeciwnik nie pojawi się na meczu?','Wykonaj screenshot lobby, oznacz administratora na Discordzie i poczekaj 15 minut od planowanej godziny.'],['Gdzie zgłosić wynik?','Kapitan zwycięskiej drużyny publikuje screenshot ekranu podsumowania na kanale #wyniki.'],['Czy można streamować swoje mecze?','Tak, po uzyskaniu zgody organizatora i z co najmniej trzyminutowym opóźnieniem.'],['Jak wygląda check-in?','Kapitan potwierdza obecność całego składu na Discordzie najpóźniej 30 minut przed meczem.'],['Gdzie organizatorzy publikują komunikaty?','W sekcji aktualności tej strony oraz na kanałach #ogłoszenia i #harmonogram na Discordzie.']];
const matches={upcoming:[['16 SIE · 19:00','Nova Vulpes','VS','Vistula Five'],['16 SIE · 20:00','Night Ravens','VS','Wawel Guard'],['17 SIE · 18:00','Baltic Storm','VS','TBD']],results:[['—','Brak rozegranych meczów','—','—']]};
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];

function init(){
  $('#players-fields').innerHTML=roles.map((r,i)=>`<div class="player-row"><span>${r}</span><label>Nick *<input name="player${i}" required minlength="2"><small class="error"></small></label><label>Rola<input value="${r.toLowerCase()}" disabled></label></div>`).join('');
  $('#accordion').innerHTML=faq.map(([q,a],i)=>`<div class="accordion-item"><button aria-expanded="false" aria-controls="faq-${i}">${q}<i>+</i></button><div id="faq-${i}"><p>${a}</p></div></div>`).join('');
  setTimeout(renderTeams,450); renderMatches('upcoming'); countdown(); setInterval(countdown,1000);
  bindEvents(); updateCounts();
}
function getTeams(){try{return [...sampleTeams,...JSON.parse(localStorage.getItem('oudTeams')||'[]')]}catch{return sampleTeams}}
function renderTeams(){
  const q=$('#team-search').value.toLowerCase(), status=$('#status-filter').value;
  const teams=getTeams().filter(t=>(t.name.toLowerCase().includes(q)||t.tag.toLowerCase().includes(q))&&(status==='all'||t.status===status));
  $('#teams-loading').hidden=true; $('#teams-grid').hidden=!teams.length; $('#teams-empty').hidden=!!teams.length;
  $('#teams-grid').innerHTML=teams.map(t=>`<article class="team-card"><div class="team-card-head"><i class="team-logo ${t.color||'cyan'}">${escapeHtml(t.tag)}</i><div><h3>${escapeHtml(t.name)} <small>[${escapeHtml(t.tag)}]</small></h3><span class="status ${t.status}">${statusLabels[t.status]}</span></div></div><p class="captain">Kapitan: <b>${escapeHtml(t.captain)}</b></p><ul class="roster">${t.players.map((p,i)=>`<li><span>${roles[i]}</span><b>${escapeHtml(p)}</b></li>`).join('')}${t.reserve?`<li><span>REZERWA</span><b>${escapeHtml(t.reserve)}</b></li>`:''}</ul></article>`).join('');
}
function updateCounts(){const accepted=getTeams().filter(t=>t.status==='accepted').length;$('#accepted-count').textContent=accepted;$('#free-count').textContent=`${Math.max(0,CONFIG.teamLimit-accepted)} wolnych`;$('#hero-slots').textContent=`${accepted} z ${CONFIG.teamLimit}`}
function countdown(){let n=Math.max(0,new Date(CONFIG.tournamentStart)-new Date()), vals=[Math.floor(n/864e5),Math.floor(n/36e5)%24,Math.floor(n/6e4)%60,Math.floor(n/1e3)%60];['days','hours','minutes','seconds'].forEach((x,i)=>$('#'+x).textContent=String(vals[i]).padStart(2,'0'))}
function renderMatches(type){$('#match-list').innerHTML=matches[type].map(m=>`<div class="match-row"><time>${m[0]}</time><span>${m[1]}</span><b>${m[2]}</b><span>${m[3]}</span></div>`).join('')}
function escapeHtml(v=''){const d=document.createElement('div');d.textContent=v;return d.innerHTML}
function toast(message){const t=$('#toast');t.textContent=message;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),4200)}
function validate(form){let ok=true;$$('[required]',form).forEach(field=>{const label=field.closest('label'), valid=field.type==='checkbox'?field.checked:field.checkValidity();if(label)label.classList.toggle('invalid',!valid);const err=label?.querySelector('.error');if(err)err.textContent=valid?'':field.validity.typeMismatch?'Podaj poprawny adres lub URL.':'To pole jest wymagane lub ma nieprawidłową długość.';if(!valid)ok=false});return ok}
function bindEvents(){
  $('.menu-toggle').addEventListener('click',e=>{const open=$('#menu').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',open)}); $$('.nav-links a').forEach(a=>a.onclick=()=>$('#menu').classList.remove('open'));
  window.addEventListener('scroll',()=>$('#back-top').classList.toggle('visible',scrollY>500));$('#back-top').onclick=()=>scrollTo({top:0,behavior:'smooth'});
  $('#team-search').oninput=renderTeams;$('#status-filter').onchange=renderTeams;$('#has-reserve').onchange=e=>$('#reserve-field').hidden=!e.target.checked;
  $$('.accordion-item button').forEach(b=>b.onclick=()=>{const item=b.parentElement,open=item.classList.toggle('open');b.setAttribute('aria-expanded',open);$('i',b).textContent=open?'−':'+'});
  $$('.tabs button').forEach(b=>b.onclick=()=>{$$('.tabs button').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderMatches(b.dataset.tab)});
  $('#registration-form').addEventListener('submit',e=>{e.preventDefault();const f=e.currentTarget;if(f.website.value){return}if(!validate(f)){const s=$('#form-summary');s.hidden=false;s.textContent='Sprawdź oznaczone pola i uzupełnij brakujące dane.';return}const data=new FormData(f),team={name:data.get('teamName').trim(),tag:data.get('tag').toUpperCase(),status:'pending',captain:data.get('captainNick').trim(),players:roles.map((_,i)=>data.get(`player${i}`).trim()),reserve:data.get('reserveNick')?.trim(),color:'cyan'};let saved=[];try{saved=JSON.parse(localStorage.getItem('oudTeams')||'[]');saved.push(team);localStorage.setItem('oudTeams',JSON.stringify(saved))}catch{}f.reset();$('#reserve-field').hidden=true;$('#form-summary').hidden=true;renderTeams();updateCounts();toast('Zgłoszenie wysłane. Odezwiemy się do kapitana w ciągu 48 godzin.');location.hash='druzyny'});
  $('#contact-form').addEventListener('submit',e=>{e.preventDefault();if(!validate(e.currentTarget)){toast('Uzupełnij poprawnie wszystkie wymagane pola.');return}e.currentTarget.reset();toast('Wiadomość została przyjęta. Dziękujemy!')});
}
document.addEventListener('DOMContentLoaded',init);
