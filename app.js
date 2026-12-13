const TYPES={
  sudoku:{label:'Классическое судоку',title:'Как решать судоку',body:'<p>Заполните поле цифрами от 1 до 9.</p><ol><li>В каждой строке каждая цифра встречается один раз.</li><li>То же правило действует для каждого столбца.</li><li>В каждом блоке 3×3 тоже должны быть все цифры от 1 до 9.</li></ol>',hint:'Сначала найдите строку, столбец или блок, где не хватает всего одной-двух цифр.'},
  picture:{label:'Судоку с картинками',title:'Как решать судоку с картинками',body:'<p>Правила те же, что в обычном судоку, только вместо цифр используются девять разных символов.</p><ol><li>Каждый символ появляется в строке один раз.</li><li>В столбце — тоже один раз.</li><li>В каждом блоке 3×3 должны встретиться все девять символов.</li></ol>',hint:'Мысленно присвойте каждому символу номер — так проверять варианты станет проще.'},
  jigsaw:{label:'Jigsaw Sudoku',title:'Как решать Jigsaw Sudoku',body:'<p>Заполните поле цифрами от 1 до 9. Здесь обычные квадраты 3×3 заменены неправильными областями.</p><ol><li>Не повторяйте цифры в строках.</li><li>Не повторяйте их в столбцах.</li><li>В каждой выделенной области должны быть все цифры от 1 до 9.</li></ol>',hint:'Проверяйте пересечения длинных областей со строками: они часто сразу исключают несколько вариантов.'},
  star:{label:'Star Battle · 10×10',title:'Как решать Star Battle',body:'<p>Расставьте звёзды в пустых клетках.</p><ol><li>В каждой строке должно быть ровно две звезды.</li><li>В каждом столбце и каждой области — тоже по две.</li><li>Звёзды не могут соприкасаться сторонами или углами.</li></ol>',hint:'Если в области осталось ровно два возможных места, соседние клетки вокруг них можно исключить.'}
};
let cards={};
const $=s=>document.querySelector(s),entry=$('#entry'),caseFile=$('#caseFile'),input=$('#fileNumber'),error=$('#lookupError');

function showTab(name){caseFile.classList.add('hidden');document.querySelectorAll('.panel').forEach(panel=>panel.classList.toggle('active',panel.dataset.panel===name));document.querySelectorAll('.tab').forEach(tab=>tab.classList.toggle('active',tab.dataset.tab===name));$('#changeFile').classList.add('hidden');history.replaceState(null,'',location.pathname);scrollTo({top:0,behavior:'smooth'})}
document.querySelectorAll('[data-tab]').forEach(control=>control.addEventListener('click',e=>{e.preventDefault();showTab(control.dataset.tab)}));
document.querySelectorAll('.series-link').forEach(control=>control.addEventListener('click',()=>{showTab('search');input.value=control.dataset.series;input.focus()}));

const archive = fetch(new URL('data.json', document.baseURI))
  .then(response => {
    if (!response.ok) throw new Error('Archive unavailable');
    return response.json();
  })
  .then(data => { cards = data.cards; return true; })
  .catch(() => false);

archive.then(ready => {
  const code = location.hash.slice(1);
  if (ready && /^\d{1,3}$/.test(code)) openCase(code);
});

$('#lookup').addEventListener('submit', async event => {
  event.preventDefault();
  const number = input.value.trim();
  if (!number) {
    error.textContent = 'Введите номер с карточки.';
    input.focus();
    return;
  }
  error.textContent = 'Открываю архив…';
  if (await archive) openCase(number);
  else error.textContent = 'Не удалось загрузить архив. Обновите страницу и попробуйте ещё раз.';
});
input.addEventListener('input',()=>{input.value=input.value.replace(/\D/g,'').slice(0,3);error.textContent=''});
$('#changeFile').addEventListener('click',()=>{showTab('search');input.focus()});
$('#reveal').addEventListener('click',()=>{$('#answerStage').classList.remove('locked');$('.sealed').textContent='рассекречено'});

function openCase(raw){const code=String(raw).replace(/\D/g,'').padStart(3,'0'),card=cards[code];if(!card){showTab('search');error.textContent='Дело с таким номером не найдено.';return}const type=TYPES[card.type];error.textContent='';document.querySelectorAll('.panel').forEach(panel=>panel.classList.remove('active'));document.querySelectorAll('.tab').forEach(tab=>tab.classList.remove('active'));caseFile.classList.remove('hidden');$('#changeFile').classList.remove('hidden');$('#caseType').textContent=type.label;$('#caseNumber').textContent=`//file ${code}`;$('#difficulty').textContent=`Сложность ${'✦'.repeat(card.difficulty)}${'◇'.repeat(5-card.difficulty)}`;$('#instructionTitle').textContent=type.title;$('#instructionBody').innerHTML=type.body;$('#hint').textContent=type.hint;$('#answerStage').classList.add('locked');$('.sealed').textContent='запечатано';render(card);history.replaceState(null,'',`#${code}`);scrollTo({top:0,behavior:'smooth'})}

function render(card){const root=$('#answerGrid');root.innerHTML='';const size=card.type==='star'?10:9;root.className=`grid ${card.type}`;root.style.gridTemplateColumns=`repeat(${size},1fr)`;const starSet=new Set((card.stars||[]).map(([r,c])=>`${r}-${c}`));for(let r=0;r<size;r++)for(let c=0;c<size;c++){const cell=document.createElement('div');cell.className='cell';if(card.regions){const region=card.regions[r][c];if(c===size-1||card.regions[r][c+1]!==region)cell.classList.add('region-r');if(r===size-1||card.regions[r+1][c]!==region)cell.classList.add('region-b')}if(card.type==='star'){if(starSet.has(`${r}-${c}`))cell.innerHTML='<span class="star-symbol">★</span>'}else if(card.type==='picture'){const img=document.createElement('img');img.src=`assets/symbol-${card.solution[r][c]}.svg`;img.alt='';cell.append(img)}else cell.textContent=card.solution[r][c];root.append(cell)}}
