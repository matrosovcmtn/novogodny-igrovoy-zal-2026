const app=document.querySelector('#app');
const games=[
['codenames','▦','Кодовые имена','Поле из 25 слов и тайный ключ.','Игра со словами','#283b60'],
['alias','≋','Alias','Объясняйте слова на время.','На скорость','#42304b'],
['hat','♜','Шляпа','Три раунда с одним набором слов.','Командная','#3e354c'],
['croc','♧','Крокодил','Покажите слово без единого звука.','Пантомима','#294443'],
['quiz','▥','Своя игра','Выбирайте тему и стоимость вопроса.','Викторина','#2b3b61'],
['eki','✳','Экивоки','Бросайте кубик и выполняйте задания на поле.','Испытания','#423749'],
['time','◷','Время — деньги','45 секунд, категории и штрафы за пас.','Дуэль','#483a32']];
let teams=['Команда 1','Команда 2'],scores=[0,0],current='',clock=null,remaining=0,total=60;
const words={
'Общие':['Мандарин','Снеговик','Чемодан','Телескоп','Камин','Пингвин','Конфетти','Маяк','Карусель','Ключ','Трамвай','Ракета','Библиотека','Облако','Зеркало','Корабль','Варежки','Фонарь','Котёнок','Глобус','Часы','Лестница','Лимон','Зонт','Барабан','Космонавт','Пианино','Ледокол','Кофемолка','Вулкан','Гирлянда','Коньки','Чайник','Самолёт','Бабочка','Остров','Снежинка','Карандаш','Парус','Кукушка','Театр','Телефон','Мороженое','Песок','Камера','Ключик','Торт','Робот','Самовар','Скрипка'],
'Праздник':['Ёлка','Дед Мороз','Снегурочка','Мандарин','Оливье','Хлопушка','Подарок','Метель','Сосулька','Снежинка','Гирлянда','Каток','Бенгальский огонь','Куранты','Салют','Варежки','Сугроб','Коньки','Сани','Снеговик'],
'Семья':['Семейный ужин','Поездка на дачу','Селфи','Поздравление','Настольная игра','Домашний пирог','Старый альбом','Путешествие','Подарок','Кот','Смешная история','Звонок бабушке'],
'Животные':['Жираф','Крокодил','Лиса','Пингвин','Ёж','Кенгуру','Кит','Сова','Слон','Белка','Верблюд','Осьминог','Медведь','Заяц','Тигр'],
'Еда':['Пельмени','Лимон','Пицца','Борщ','Хлеб','Мороженое','Сыр','Огурец','Шоколад','Мёд','Рис','Яблоко','Суп','Торт','Макароны'],
'Города':['Москва','Казань','Париж','Рим','Токио','Лондон','Берлин','Самара','Сочи','Мадрид','Прага','Вена','Минск','Тбилиси','Дубай']};
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function stopClock(){if(clock!==null)clearInterval(clock);clock=null}
function fullscreen(){if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.()}
function dialog(title,body,save){let d=document.createElement('dialog');d.innerHTML='<h3>'+title+'</h3>'+body+'<div class="actions"><button class="primary" id="save">Готово</button><button id="cancel">Отмена</button></div>';document.body.append(d);d.querySelector('#cancel').onclick=()=>d.close();d.querySelector('#save').onclick=()=>{save(d);d.close()};d.onclose=()=>d.remove();d.showModal()}
function editTeams(){dialog('Названия команд','<label class="field">Первая команда<input id="a" value="'+esc(teams[0])+'"></label><label class="field">Вторая команда<input id="b" value="'+esc(teams[1])+'"></label>',d=>{teams=[d.querySelector('#a').value.trim()||teams[0],d.querySelector('#b').value.trim()||teams[1]];saveState();let bar=document.querySelector('.scorebar');if(bar)bar.outerHTML=scoreHTML()})}
function scoreHTML(){return '<div class="scorebar">'+teams.map((t,i)=>'<div class="scoreteam"><strong>'+esc(t)+'</strong><span class="score" id="score'+i+'">'+scores[i]+'</span><button onclick="score('+i+',-1)">−</button><button onclick="score('+i+',1)">+</button></div>').join('')+'<button onclick="resetScores()">Сбросить счёт</button></div>'}
function score(i,n){scores[i]+=n;saveState();document.querySelector('#score'+i).textContent=scores[i]}
function resetScores(){if(confirm('Сбросить очки обеих команд?')){scores=[0,0];saveState();document.querySelectorAll('.score').forEach(e=>e.textContent=0)}}
function home(){stopClock();running=false;duelRunning=false;current='';app.innerHTML='<section class="hero"><div class="heroText"><div class="eyebrow">Семейный вечер · 31 декабря</div><h1>Новогодняя игра</h1><p>Семь игр для общего праздника. Выберите игру и включите демонстрацию вкладки в Телемосте.</p></div><svg class="art" viewBox="0 0 260 240" aria-hidden="true"><g fill="none" stroke="#ffd181" stroke-width="2"><path d="M138 12L198 117H78Z M138 49L215 164H61Z M138 90L236 213H40Z"/><path d="M127 214v22h22v-22"/><path d="M138 0v24M126 12h24"/></g><g fill="#ffd181"><circle cx="138" cy="65" r="4"/><circle cx="107" cy="120" r="4"/><circle cx="171" cy="139" r="5"/><circle cx="83" cy="190" r="4"/><circle cx="152" cy="185" r="4"/><circle cx="225" cy="55" r="3"/><circle cx="47" cy="74" r="3"/></g></svg></section><div class="sectionhead"><div><div class="eyebrow">Выбор игры</div><h2>Игровой зал</h2></div><span class="pill">7 игр</span></div><section class="grid">'+games.map(g=>'<button class="card" style="--tint:'+g[5]+'" onclick="selectGame(\''+g[0]+'\')"><span class="icon">'+g[1]+'</span><h3>'+g[2]+'</h3><p>'+g[3]+'</p><span class="tag">'+g[4]+'</span></button>').join('')+'</section><section class="panel" style="margin-top:20px"><div class="eyebrow">Внешняя игра</div><h3>Jackbox Party</h3><p class="notice">Запустите набор на компьютере ведущего и покажите его в Телемосте. Игроки отвечают со своих телефонов.</p><button onclick="jackboxHelp()">Как запустить Jackbox</button></section>'+scoreHTML()}
function shell(id,body){let g=games.find(x=>x[0]===id);app.innerHTML='<div class="gamehead"><button class="back" onclick="home()">Все игры</button><div class="eyebrow">'+g[4]+'</div><h2>'+g[2]+'</h2></div><div class="playarea">'+body+'</div>'+scoreHTML()}
function selectGame(id){stopClock();running=false;duelRunning=false;current=id;if(id==='codenames')codeSetup();else if(id==='quiz')quizSetup();else if(id==='time')timeSetup();else if(id==='eki')ekiSetup();else wordSetup(id)}
let deck=[],wi=0,round=1,baseDeck=[],wordMode='',deadline=0,running=false,seen=0;
function wordSetup(id){wordMode=id;round=1;shell(id,'<div class="panel"><h3>Подготовка слов</h3><label class="field">Набор<select id="category">'+Object.keys(words).map(k=>'<option>'+k+'</option>').join('')+'</select></label><label class="field">Свои слова (необязательно, по одному в строке)<textarea id="custom" placeholder="Наша поездка&#10;Бабушкин пирог"></textarea></label><label class="field">Длительность хода<select id="duration"><option>30</option><option selected>60</option><option>90</option></select></label><p class="notice">Слова появятся на общем экране. Для тайных слов отверните телевизор или используйте бумажные карточки.</p><div class="actions"><button class="primary" onclick="startWords()">Начать игру</button></div></div>')}
function startWords(){running=false;let custom=document.querySelector('#custom').value.split(/\n/).map(s=>s.trim()).filter(Boolean);baseDeck=shuffle(custom.length?custom:words[document.querySelector('#category').value]);deck=[...baseDeck];wi=0;round=1;total=Number(document.querySelector('#duration').value);remaining=total;seen=0;renderWord()}
function renderWord(){let modes=['Объяснение','Одно слово','Пантомима'];let task=wordMode==='hat'?modes[round-1]:wordMode==='croc'?'Пантомима':wordMode==='eki'?['Объяснение','Рисунок','Пантомима','Одно слово'][seen%4]:'Объяснение';shell(wordMode,'<div class="row"><span class="pill">'+(wordMode==='hat'?'Раунд '+round+' из 3 · ':'')+task+'</span><span class="muted">Карточка '+(wi+1)+' из '+deck.length+'</span></div><div class="wordbox"><div class="word">'+esc(deck[wi]||'Все слова сыграны')+'</div></div><div class="panel"><div class="timer" id="timer">'+Math.ceil(remaining)+'</div><div class="bar"><i id="progress" style="width:'+(remaining/total*100)+'%"></i></div><div class="actions" style="margin-top:16px"><button class="primary" id="toggle" onclick="toggleWord()">'+(running?'Пауза':'Старт / продолжить')+'</button><button onclick="wordNext(true)">Угадали</button><button onclick="wordNext(false)">Пропуск</button><button onclick="newTurn()">Новый ход</button></div></div><p class="notice">'+(wordMode==='hat'?'В каждом раунде используются те же слова. После окончания набора начнётся следующий раунд.':wordMode==='eki'?'Способ объяснения меняется с каждой карточкой. Для рисунка используйте лист бумаги перед камерой.':'После хода начислите очки кнопками ниже.')+'</p>')}
function updateTimer(){let e=document.querySelector('#timer'),p=document.querySelector('#progress');if(e)e.textContent=Math.ceil(remaining);if(p)p.style.width=Math.max(0,remaining/total*100)+'%'}
function toggleWord(){if(wi>=deck.length)return;if(running){remaining=Math.max(0,(deadline-Date.now())/1000);running=false;stop()}else{if(remaining<=0)remaining=total;deadline=Date.now()+remaining*1000;running=true;clock=setInterval(()=>{remaining=Math.max(0,(deadline-Date.now())/1000);updateTimer();if(!remaining){running=false;stopClock();document.querySelector('#toggle').textContent='Время вышло'}},80)}document.querySelector('#toggle').textContent=running?'Пауза':'Старт / продолжить'}
function wordNext(ok){if(wi>=deck.length)return;if(running&&Date.now()>=deadline)return;if(ok)seen++;wi++;if(wi>=deck.length){running=false;stopClock();if(wordMode==='hat'&&round<3){round++;deck=shuffle(baseDeck);wi=0;remaining=total}else remaining=0}renderWord()}
function newTurn(){stopClock();running=false;remaining=total;if(wi>=deck.length){deck=shuffle(baseDeck);wi=0;round=1}renderWord()}
let codeCards=[],key=false,codeTurn=0;
function codeSetup(){shell('codenames','<div class="panel"><h3>Подготовка поля</h3><p class="notice">25 слов, 9 карт одной команды, 8 другой, 7 нейтральных и 1 чёрная. Ключ показывайте только капитанам.</p><label class="field">Свои слова (необязательно, минимум 25 строк)<textarea id="codeCustom"></textarea></label><button class="primary" onclick="makeCode()">Разложить карты</button></div>')}
function makeCode(){let custom=document.querySelector('#codeCustom').value.split(/\n/).map(s=>s.trim()).filter(Boolean);let pool=[...new Set(custom.length?custom:words['Общие'])];if(pool.length<25){alert('Нужно минимум 25 разных слов');return}let colors=shuffle([...Array(9).fill('red'),...Array(8).fill('blue'),...Array(7).fill('neutral'),'black']);codeCards=shuffle(pool).slice(0,25).map((w,i)=>({w,c:colors[i],used:false}));key=false;codeTurn=0;renderCode()}
function renderCode(){shell('codenames','<div class="row"><span class="pill">Ход · '+(codeTurn===0?'Красные':'Синие')+'</span><span class="muted">Осталось красных '+codeCards.filter(c=>c.c==='red'&&!c.used).length+' · синих '+codeCards.filter(c=>c.c==='blue'&&!c.used).length+'</span></div><div class="board">'+codeCards.map((c,i)=>'<button class="tile '+((key||c.used)?c.c:'')+(c.used?' covered':'')+'" onclick="reveal('+i+')">'+esc(c.w)+'</button>').join('')+'</div><div class="actions"><button onclick="copyKey(\'red\')">Ключ красных</button><button onclick="copyKey(\'blue\')">Ключ синих</button><button onclick="toggleKey()">'+(key?'Скрыть ключ':'Показать ключ')+'</button><button onclick="codeTurn=1-codeTurn;renderCode()">Сменить ход</button><button onclick="codeSetup()">Новое поле</button></div><p class="notice">Нажмите на слово, чтобы открыть карту. Ключ виден всем, кто смотрит демонстрацию. На время просмотра ключа остановите трансляцию или передайте капитанам цвета лично. Красные начинают.</p>')}
function toggleKey(){if(!key&&!confirm('Ключ увидят все зрители. Остановите демонстрацию перед показом. Продолжить?'))return;key=!key;renderCode()}
function reveal(i){let c=codeCards[i];if(c.used||key)return;c.used=true;if(c.c==='black'){renderCode();alert('Чёрная карта. Раунд окончен, победила другая команда.');return}if(c.c!==(codeTurn===0?'red':'blue'))codeTurn=1-codeTurn;renderCode();if(['red','blue'].some(col=>codeCards.filter(c=>c.c===col).every(c=>c.used)))alert('Все карты одной команды открыты!')}
const quizData=[
['Новый год',[['Как называется первый месяц года?','Январь'],['Какой цитрус часто ставят на новогодний стол?','Мандарин'],['Чем обычно украшают верхушку ёлки?','Звездой'],['Как называется праздничный бой часов?','Куранты'],['В какой стране находится Лапландия, известная домом Санта-Клауса?','В Финляндии']]],
['География',[['Столица Франции?','Париж'],['На каком континенте находится Египет?','Африка'],['Самый большой океан?','Тихий'],['Столица Японии?','Токио'],['Какой пролив разделяет Европу и Африку у Испании?','Гибралтарский']]],
['Природа',[['Во что превращается гусеница?','В бабочку'],['Сколько ног у паука?','Восемь'],['Какое млекопитающее умеет летать?','Летучая мышь'],['Как называется дерево с иголками и шишками?','Например, ель'],['Какой орган растения обычно поглощает воду из почвы?','Корень']]],
['Кино',[['Как зовут снеговика из «Холодного сердца»?','Олаф'],['Как зовут героя фильма «Один дома»?','Кевин'],['Кто потерял хрустальную туфельку?','Золушка'],['Как зовут зелёного огра из мультфильма?','Шрек'],['Как зовут льва из «Короля Льва»?','Симба']]],
['Наука',[['Сколько дней в невисокосном году?','365'],['Как называется спутник Земли?','Луна'],['При какой температуре по Цельсию замерзает пресная вода?','Около 0 °C'],['Какая планета известна кольцами?','Сатурн'],['Как называется процесс превращения воды в пар?','Испарение']]]];
let used=new Set(),activeQ=null,answerShown=false;
function quizSetup(){shell('quiz','<p class="notice">Выберите стоимость, прочитайте вопрос и откройте ответ. Очки начисляет ведущий.</p><div class="board">'+quizData.map(x=>'<div class="quizhead">'+x[0]+'</div>').join('')+Array.from({length:5},(_,r)=>quizData.map((c,i)=>'<button class="tile quiztile" '+(used.has(i+'-'+r)?'disabled':'')+' onclick="quizQuestion('+i+','+r+')">'+((r+1)*100)+'</button>').join('')).join('')+'</div><button onclick="used.clear();quizSetup()">Обновить поле</button>')}
function quizQuestion(i,r){activeQ=[i,r];answerShown=false;used.add(i+'-'+r);showQuestion()}
function showQuestion(){let [i,r]=activeQ;let q=quizData[i][1][r];shell('quiz','<div class="panel"><span class="pill">'+quizData[i][0]+' · '+(r+1)*100+'</span><div class="wordbox" style="margin:15px 0"><h2>'+q[0]+'</h2></div>'+(answerShown?'<p><strong>Ответ</strong> · '+q[1]+'</p><div class="actions">'+teams.map((t,n)=>'<button class="primary" onclick="quizAward('+n+','+(r+1)*100+')">'+esc(t)+' +'+(r+1)*100+'</button>').join('')+'<button onclick="quizSetup()">Без очков</button></div>':'<button class="primary" onclick="answerShown=true;showQuestion()">Показать ответ</button>')+'</div>')}
function quizAward(n,p){scores[n]+=p;saveState();quizSetup()}
const rapid={
'Столицы':[['Франция','Париж'],['Япония','Токио'],['Италия','Рим'],['Испания','Мадрид'],['Германия','Берлин'],['Австрия','Вена'],['Польша','Варшава'],['Греция','Афины'],['Норвегия','Осло'],['Швеция','Стокгольм'],['Финляндия','Хельсинки'],['Португалия','Лиссабон']],
'Животные':[['Сколько ног у паука?','8'],['Детёныш овцы','Ягнёнок'],['Самый высокий наземный зверь','Жираф'],['Птица, символ Антарктики','Пингвин'],['Чем дышат рыбы?','Жабрами'],['Животное с хоботом','Слон'],['Как называется дом бобра?','Хатка'],['Полосатый хищник из семейства кошачьих','Тигр'],['Сколько горбов у двугорбого верблюда?','2'],['Чем покрыто тело ежа?','Иголками']],
'Кино':[['Герой «Один дома»','Кевин'],['Снеговик из «Холодного сердца»','Олаф'],['Зелёный огр','Шрек'],['Лев из «Короля Льва»','Симба'],['Деревянный мальчик из сказки Толстого','Буратино'],['Медвежонок с малиновым вареньем','Винни-Пух'],['Друг Чебурашки','Крокодил Гена'],['Девочка с синими волосами в сказке о Буратино','Мальвина'],['Кто жил на крыше у Малыша?','Карлсон'],['Волшебник из Изумрудного города','Гудвин']],
'Еда':[['Из чего делают сыр?','Из молока'],['Фрукт с кожурой и длинной изогнутой формой','Банан'],['Главный овощ красного борща','Свёкла'],['Японское блюдо из риса с начинкой','Суши'],['Зелёный овощ с соцветиями','Брокколи'],['Из чего делают какао?','Из какао-бобов'],['Суп на свекольном отваре','Свекольник'],['Итальянское блюдо из теста с начинкой в духовке','Пицца'],['Продукт пчёл','Мёд'],['Крупа для ризотто','Рис']],
'Планета':[['Самая большая планета Солнечной системы','Юпитер'],['Красная планета','Марс'],['Спутник Земли','Луна'],['Звезда в центре Солнечной системы','Солнце'],['Планета с яркими кольцами','Сатурн'],['Ближайшая к Солнцу планета','Меркурий'],['Сколько планет в Солнечной системе?','8'],['Планета, на которой мы живём','Земля'],['Самый большой океан Земли','Тихий'],['Материк с Южным полюсом','Антарктида']],
'Праздник':[['Первый месяц года','Январь'],['Кто внучка Деда Мороза?','Снегурочка'],['Как называют праздничные часы на Спасской башне?','Куранты'],['Зимняя обувь с лезвиями','Коньки'],['Цитрус, популярный на Новый год','Мандарин'],['Что зажигают и держат в руке на празднике?','Бенгальский огонь'],['Белые хлопья зимой','Снежинки'],['Украшенная хвойная красавица','Ёлка'],['Что кладут под ёлку?','Подарки'],['Праздничные огни в небе','Салют']]};
const rapidExtra={
'Столицы':[['Чехия','Прага'],['Венгрия','Будапешт'],['Турция','Анкара'],['Китай','Пекин'],['Индия','Нью-Дели'],['Египет','Каир'],['Аргентина','Буэнос-Айрес'],['Бразилия','Бразилиа'],['Канада','Оттава'],['Австралия','Канберра']],
'Животные':[['Самая большая рыба','Китовая акула'],['Животное, строящее плотины','Бобр'],['Морской зверь с бивнями','Морж'],['Сумчатый зверь из Австралии','Кенгуру'],['Птица, приносящая весну','Жаворонок'],['Зимний сон проводит в берлоге','Медведь'],['Самое крупное наземное животное','Африканский слон'],['Животное с панцирем','Черепаха'],['Ночное хищное семейство птиц','Совы'],['Как называется жилище медведя?','Берлога']],
'Кино':[['Заяц, которого догоняет волк','Ну, погоди!'],['Девочка в красной шапочке','Красная Шапочка'],['Кто живёт в Простоквашино с Дядей Фёдором? Назовите кота','Матроскин'],['Моряк с татуировкой якоря из мультфильмов','Попай'],['Медведь из мультфильма про Машу','Медведь'],['Как зовут деревянного мальчика с длинным носом?','Буратино'],['Дракон из мультфильма «Как приручить дракона»','Беззубик'],['Как зовут подругу Шрека?','Фиона'],['Мышонок, который дружит с котом Томом','Джерри'],['Кот из мультфильма про Леопольда','Леопольд']],
'Еда':[['Из чего обычно делают муку для хлеба?','Из зерна'],['Напиток из чайных листьев','Чай'],['Оранжевый корнеплод','Морковь'],['Зелень с пером и луковицей','Лук'],['Сладкое блюдо из ягод с сахаром','Варенье'],['Молочный напиток с бактериями','Кефир'],['Из чего делают омлет?','Из яиц'],['Паста в форме бантиков','Фарфалле'],['Зёрна, из которых делают попкорн','Кукуруза'],['Гриб с красной шляпкой и белыми точками','Мухомор']],
'Планета':[['Планета с самым коротким годом','Меркурий'],['Как называется наша галактика?','Млечный Путь'],['Первая женщина в космосе','Валентина Терешкова'],['Первый человек в космосе','Юрий Гагарин'],['Естественный спутник Марса, названный в честь страха','Фобос'],['Как называется полярное сияние на юге?','Южное сияние'],['Самая горячая планета','Венера'],['Сколько спутников у Земли?','1'],['Как называется наука о небесных телах?','Астрономия'],['Какая планета вращается почти на боку?','Уран']],
'Праздник':[['Какой месяц завершает год?','Декабрь'],['Что лепят из снега с морковкой вместо носа?','Снеговика'],['Как называется замёрзший дождь на ветках?','Лёд'],['Чем украшают ёлку из лампочек?','Гирляндой'],['Праздничный напиток из винограда с пузырьками','Шампанское'],['Как называется снег на ветках?','Иней'],['Зимняя обувь для лыж','Ботинки'],['Кто приносит подарки со Снегурочкой?','Дед Мороз'],['Что надевают на руки зимой?','Варежки или перчатки'],['Как называется первый день года?','Первое января']]};
let bans=[null,null],chosen=[],duel=0,duelDeck=[],di=0,correct=0,duelResults=[],duelRunning=false,duelStarted=0,duelEnd=0,duelTarget=5;
function timeSetup(){bans=[null,null];chosen=[];duel=0;duelResults=[];duelRunning=false;let cats=Object.keys(rapid);shell('time','<div class="panel"><h3>Подготовка дуэли</h3><p class="notice">Две команды по три человека. В дуэли участвуют по двое от команды. У каждой команды один бан. Ведущий выбирает тему из оставшихся.</p>'+teams.map((t,i)=>'<label class="field">'+esc(t)+' запрещает категорию<select id="ban'+i+'" onchange="setBan('+i+',this.value)"><option value="">Без бана</option>'+cats.map(c=>'<option>'+c+'</option>').join('')+'</select></label>').join('')+'<label class="field">Категория дуэли<select id="topic">'+cats.map(c=>'<option>'+c+'</option>').join('')+'</select></label><label class="field">Правильных ответов для финиша<input type="number" id="target" min="1" max="5" value="5"></label><p class="notice">Лимит 45 секунд. Пас отнимает 3 секунды. Побеждает команда, достигшая цели быстрее. Если обе не успели, сравните число ответов.</p><button class="primary" onclick="prepareDuel()">Подготовить заходы</button></div>')}
function setBan(i,v){bans[i]=v||null;let s=document.querySelector('#topic'),old=s.value;s.innerHTML=Object.keys(rapid).filter(c=>!bans.includes(c)).map(c=>'<option>'+c+'</option>').join('');if([...s.options].some(o=>o.value===old))s.value=old}
function prepareDuel(){let topic=document.querySelector('#topic').value;duelTarget=Math.min(5,Math.max(1,Number(document.querySelector('#target').value)||5));let pool=shuffle([...rapid[topic],...rapidExtra[topic]]);duelDeck=[pool.slice(0,10),pool.slice(10,20)];duel=0;duelResults=[];initDuel()}
function initDuel(){stopClock();duelRunning=false;di=0;correct=0;remaining=45;total=45;renderDuel()}
function renderDuel(){let q=duelDeck[duel][di];shell('time','<div class="row"><span class="pill">Заход · '+esc(teams[duel])+'</span><span class="muted">Верно '+correct+' / '+duelTarget+'</span></div><div class="wordbox"><div><div class="eyebrow">Вопрос</div><div class="word">'+esc(q?q[0]:'Заход завершён')+'</div><p id="solution" class="muted" hidden>'+esc(q?q[1]:'')+'</p></div></div><div class="panel"><div class="timer" id="timer">'+Math.ceil(remaining)+'</div><div class="bar"><i id="progress" style="width:'+(remaining/45*100)+'%"></i></div><div class="actions" style="margin-top:15px"><button class="primary" id="duelStart" onclick="startDuel()">Старт</button><button onclick="showSolution()">Ответ</button><button id="yes" disabled onclick="duelStep(true)">Верно</button><button id="pass" disabled onclick="duelStep(false)">Пас −3 с</button><button onclick="finishDuel()">Завершить</button></div></div>')}
function showSolution(){document.querySelector('#solution').hidden=false}
function startDuel(){if(duelRunning||remaining<=0)return;duelRunning=true;duelStarted=Date.now();duelEnd=duelStarted+45000;document.querySelector('#duelStart').disabled=true;document.querySelector('#yes').disabled=false;document.querySelector('#pass').disabled=false;clock=setInterval(()=>{remaining=Math.max(0,(duelEnd-Date.now())/1000);updateTimer();if(!remaining)finishDuel()},60)}
function duelStep(ok){if(!duelRunning)return;if(ok)correct++;else duelEnd-=3000;di++;remaining=Math.max(0,(duelEnd-Date.now())/1000);if(correct>=duelTarget||di>=duelDeck[duel].length||remaining<=0){finishDuel();return}renderDuel();document.querySelector('#duelStart').disabled=true;document.querySelector('#yes').disabled=false;document.querySelector('#pass').disabled=false}
function finishDuel(){stopClock();duelRunning=false;let elapsed=45-remaining;duelResults[duel]={correct,elapsed,finished:correct>=duelTarget};if(duel===0){shell('time','<div class="panel"><h3>Первый заход завершён</h3><p>'+esc(teams[0])+' · '+correct+' верно · '+elapsed.toFixed(1)+' с</p><button class="primary" onclick="duel=1;initDuel()">Заход второй команды</button></div>')}else{let a=duelResults[0],b=duelResults[1];let win=a.finished!==b.finished?(a.finished?0:1):a.finished?(a.elapsed===b.elapsed?-1:a.elapsed<b.elapsed?0:1):(a.correct===b.correct?-1:a.correct>b.correct?0:1);shell('time','<div class="panel"><h3>Итоги дуэли</h3>'+duelResults.map((r,i)=>'<p>'+esc(teams[i])+' · '+r.correct+' верно · '+r.elapsed.toFixed(1)+' с</p>').join('')+'<h2>'+(win<0?'Ничья':'Победила '+esc(teams[win]))+'</h2><div class="actions">'+(win<0?'':'<button class="primary" onclick="score('+win+',1);this.disabled=true">Начислить очко</button>')+'<button onclick="timeSetup()">Новая дуэль</button></div></div>')}}
let capture=null,video=null,rail=null,crop={x:0,y:0,w:1,h:1},detector=null,visionDetector=null,visionLoading=false;
let frame=0,frameType='raf',lastDetect=0,lastDraw=0,lastVideoTime=-1,captureMode='gallery',tracks=[],nextTrack=0,analysisCanvas=null,detectBusy=false,captureEpoch=0;
let drawnFrames=0,statsSince=0,renderFps=0;
function cameraSetup(){
 const d=document.createElement('dialog');d.style.width='min(720px,94vw)';
 d.innerHTML='<h3>Окна видео</h3><p class="notice">Выберите окно Телемоста с галереей участников. Оставьте его открытым в отдельном окне. На предпросмотре выделите область галереи.</p><label class="field">Режим показа<select id="captureMode"><option value="gallery">Вся выбранная область</option><option value="faces">Отдельные лица</option></select></label><div id="cropArea"></div><p id="captureStatus" class="notice"></p><div class="actions"><button class="primary" id="captureStart">Выбрать окно</button><button id="captureStop">Отключить</button><button id="captureClose">Закрыть</button></div>';
 document.body.append(d);
 const mode=d.querySelector('#captureMode');mode.value=captureMode;
 mode.onchange=()=>{captureMode=mode.value;tracks=[];if(captureMode==='faces'&&capture)ensureFaceDetector();updateCaptureStatus(d)};
 d.querySelector('#captureClose').onclick=()=>d.close();d.onclose=()=>d.remove();
 d.querySelector('#captureStop').onclick=()=>{stopCapture();d.close()};
 d.querySelector('#captureStart').onclick=async()=>{
  if(!navigator.mediaDevices?.getDisplayMedia){d.querySelector('#captureStatus').textContent='Захват экрана недоступен в этом браузере.';return}
  try{
   const stream=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:{ideal:30,max:30},width:{ideal:1920},height:{ideal:1080}},audio:false});
   stopCapture();capture=stream;captureEpoch++;crop={x:0,y:0,w:1,h:1};
   video=document.createElement('video');video.srcObject=stream;video.muted=true;video.playsInline=true;await video.play();
   stream.getVideoTracks()[0].onended=stopCapture;
   makeRail();drawRail();showCrop(d);if(captureMode==='faces')ensureFaceDetector();updateCaptureStatus(d);
  }catch(e){d.querySelector('#captureStatus').textContent='Захват не начат. Проверьте разрешение браузера.'}
 };
 if(capture&&video)showCrop(d);
 updateCaptureStatus(d);d.showModal();
}
function updateCaptureStatus(d){
 const el=d.querySelector('#captureStatus');if(!el)return;
 if(!capture){el.textContent='Сначала выберите окно Телемоста.';return}
 const s=capture.getVideoTracks()[0]?.getSettings()||{};
 el.textContent='Источник '+(s.width||video?.videoWidth||'?')+' × '+(s.height||video?.videoHeight||'?')+' · '+(s.frameRate?Math.round(s.frameRate)+' кадр/с':'частота неизвестна')+' · отрисовка '+renderFps+' кадр/с'+(captureMode==='faces'?(visionDetector||detector?' · поиск лиц включён':visionLoading?' · загрузка поиска лиц':' · поиск лиц недоступен, показывается область'):'');
}
function showCrop(d){
 const area=d.querySelector('#cropArea');
 area.innerHTML='<p class="notice">Протяните указателем по галерее и примените область. Без выделения останется текущая область.</p><canvas id="cropCanvas"></canvas><button id="applyCrop" class="primary">Применить область</button>';
 const canvas=area.querySelector('canvas'),ctx=canvas.getContext('2d');let start=null,rect=null,last=0;
 canvas.width=720;canvas.height=Math.max(1,Math.round(720*(video.videoHeight||9)/(video.videoWidth||16)));
 function paint(t){
  if(!canvas.isConnected||!video)return;
  if(t-last>65&&video.readyState>=2){last=t;ctx.drawImage(video,0,0,canvas.width,canvas.height);const r=rect||crop;ctx.strokeStyle='#ffd181';ctx.lineWidth=3;ctx.strokeRect(r.x*canvas.width,r.y*canvas.height,r.w*canvas.width,r.h*canvas.height)}
  requestAnimationFrame(paint)
 }
 function pos(e){const b=canvas.getBoundingClientRect();return {x:Math.max(0,Math.min(1,(e.clientX-b.left)/b.width)),y:Math.max(0,Math.min(1,(e.clientY-b.top)/b.height))}}
 canvas.onpointerdown=e=>{start=pos(e);canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!start)return;const p=pos(e);rect={x:Math.min(start.x,p.x),y:Math.min(start.y,p.y),w:Math.abs(start.x-p.x),h:Math.abs(start.y-p.y)}};
 canvas.onpointerup=()=>{start=null};canvas.onpointercancel=()=>{start=null};
 area.querySelector('#applyCrop').onclick=()=>{if(rect&&rect.w>.03&&rect.h>.03){crop=rect;tracks=[]}d.close()};
 requestAnimationFrame(paint)
}
function makeRail(){if(!rail){rail=document.createElement('aside');rail.id='videoRail';document.body.append(rail)}document.body.classList.add('withVideo')}
function stopCapture(){
 captureEpoch++;
 if(visionDetector){try{visionDetector.close()}catch(e){}visionDetector=null}
 if(frame){if(frameType==='video'&&video?.cancelVideoFrameCallback)video.cancelVideoFrameCallback(frame);else cancelAnimationFrame(frame)}frame=0;
 const old=capture;capture=null;if(old)old.getTracks().forEach(t=>t.stop());
 video=null;detector=null;visionLoading=false;detectBusy=false;tracks=[];lastDetect=0;lastDraw=0;lastVideoTime=-1;drawnFrames=0;statsSince=0;renderFps=0;
 document.body.classList.remove('withVideo');if(rail)rail.innerHTML=''
}
function ensureFaceDetector(){
 if(!capture||detector||visionDetector||visionLoading)return;
 try{if(typeof FaceDetector!=='undefined')detector=new FaceDetector({fastMode:true,maxDetectedFaces:8})}catch(e){detector=null}
 if(!detector&&/^https?:$/.test(location.protocol))loadVision(capture,null)
}
function captureBounds(){
 return {x:crop.x*video.videoWidth,y:crop.y*video.videoHeight,w:crop.w*video.videoWidth,h:crop.h*video.videoHeight}
}
function updateTracks(boxes,now){
 const used=new Set();
 for(const b of boxes.slice(0,8)){
  const cx=b.x+b.width/2,cy=b.y+b.height/2;
  let best=null,dist=Infinity;
  for(const t of tracks){if(used.has(t.id))continue;const d=Math.hypot(cx-t.x-t.width/2,cy-t.y-t.height/2);if(d<dist&&d<Math.max(45,t.width*1.5)){best=t;dist=d}}
  if(best){for(const k of ['x','y','width','height'])best[k]=best[k]*.55+b[k]*.45;best.seen=now;best.hits++;used.add(best.id)}
  else{const t={...b,id:nextTrack++,seen:now,hits:1};tracks.push(t);used.add(t.id)}
 }
 tracks=tracks.filter(t=>now-t.seen<3500).sort((a,b)=>a.id-b.id)
}
function detectFaces(now,bounds){
 if(detectBusy||(!detector&&!visionDetector))return;
 if(!analysisCanvas)analysisCanvas=document.createElement('canvas');
 const scale=Math.min(1,960/bounds.w);
 const w=Math.max(1,Math.round(bounds.w*scale)),h=Math.max(1,Math.round(bounds.h*scale));
 if(analysisCanvas.width!==w||analysisCanvas.height!==h){analysisCanvas.width=w;analysisCanvas.height=h}
 const ctx=analysisCanvas.getContext('2d');ctx.drawImage(video,bounds.x,bounds.y,bounds.w,bounds.h,0,0,w,h);
 const epoch=captureEpoch;
 const map=b=>({x:bounds.x+b.x/scale,y:bounds.y+b.y/scale,width:b.width/scale,height:b.height/scale});
 if(visionDetector){
  try{const result=visionDetector.detectForVideo(analysisCanvas,now);updateTracks(result.detections.filter(d=>d.boundingBox).map(d=>map({x:d.boundingBox.originX,y:d.boundingBox.originY,width:d.boundingBox.width,height:d.boundingBox.height})),now)}catch(e){}
 }else if(detector){
  detectBusy=true;detector.detect(analysisCanvas).then(f=>{if(epoch===captureEpoch)updateTracks(f.map(z=>map(z.boundingBox)),now)}).catch(()=>{if(epoch===captureEpoch){detector=null;if(/^https?:$/.test(location.protocol))loadVision(capture,null)}}).finally(()=>{if(epoch===captureEpoch)detectBusy=false})
 }
}
function paintRegion(c,r,width,height){
 if(c.width!==width)c.width=width;if(c.height!==height)c.height=height;
 const ctx=c.getContext('2d');try{ctx.drawImage(video,r.x,r.y,r.w,r.h,0,0,width,height)}catch(e){}
}
function drawRail(now=performance.now()){
 if(!video||!capture)return;
 if(video.readyState>=2&&video.videoWidth&&video.videoHeight){
  const bounds=captureBounds();
  if(captureMode==='faces'&&now-lastDetect>=700){lastDetect=now;detectFaces(now,bounds)}
  if((frameType==='video'||now-lastDraw>=30)&&video.currentTime!==lastVideoTime){
   lastDraw=now;lastVideoTime=video.currentTime;
   const stable=captureMode==='faces'?tracks.filter(t=>t.hits>=2):[];
   const regions=stable.length?stable.map(t=>{
    const w=Math.min(bounds.w,t.width*1.9),h=Math.min(bounds.h,t.height*1.7);
    return {w,h,x:Math.max(bounds.x,Math.min(bounds.x+bounds.w-w,t.x-(w-t.width)/2)),y:Math.max(bounds.y,Math.min(bounds.y+bounds.h-h,t.y-t.height*.38))}
   }):[bounds];
   while(rail.children.length>regions.length)rail.lastChild.remove();
   regions.forEach((r,i)=>{
    let c=rail.children[i];if(!c){c=document.createElement('canvas');rail.append(c)}
    const width=Math.min(800,Math.max(160,Math.round(r.w))),height=Math.max(1,Math.round(width*r.h/r.w));
    paintRegion(c,r,width,height)
   });
   drawnFrames++;if(!statsSince)statsSince=now;
   if(now-statsSince>=1000){renderFps=Math.round(drawnFrames*1000/(now-statsSince));drawnFrames=0;statsSince=now;const d=document.querySelector('dialog #captureStatus')?.closest('dialog');if(d)updateCaptureStatus(d)}
  }
 }
 if(video?.requestVideoFrameCallback){frameType='video';frame=video.requestVideoFrameCallback(drawRail)}else{frameType='raf';frame=requestAnimationFrame(drawRail)}
}

async function copyKey(color){
 let lines=codeCards.map((c,i)=>c.c===color?String.fromCharCode(65+Math.floor(i/5))+(i%5+1)+' · '+c.w:null).filter(Boolean);
 let txt=(color==='red'?'Красные':'Синие')+'\n'+lines.join('\n');
 try{await navigator.clipboard.writeText(txt);alert('Ключ скопирован. Отправьте его капитану лично.')}catch(e){prompt('Скопируйте ключ и отправьте капитану лично',txt)}
}

let ekiPos=[0,0],ekiTeam=0,ekiDie=0,ekiPhase='roll',ekiWord='',ekiMode='',ekiSeconds=60;
const ekiTasks=['Объяснение','Пантомима','Рисунок','Одно слово','Лепка','Звуки'];
function ekiSetup(){stopClock();running=false;ekiPos=[0,0];ekiTeam=0;ekiPhase='roll';ekiDie=0;ekiRender()}
function ekiRender(){
 let board=Array.from({length:30},(_,i)=>'<div class="tile '+(i%2?'neutral':'')+'">'+(i+1)+'<br>'+[0,1].filter(t=>ekiPos[t]===i+1).map(t=>t?'🔵':'🔴').join('')+'<small>'+ekiTasks[i%6]+'</small></div>').join('');
 shell('eki','<div class="row"><span class="pill">Ход · '+esc(teams[ekiTeam])+'</span><span class="muted">Красные '+ekiPos[0]+' · синие '+ekiPos[1]+'</span></div><div class="board">'+board+'</div><div class="panel">'+
 (ekiPhase==='roll'?'<h3>Бросок кубика</h3><p class="notice">Бросьте кубик, выполните задание за 60 секунд. При успехе фишка остаётся на клетке.</p><button class="primary" onclick="ekiRoll()">Бросить кубик</button>':
 '<div class="eyebrow">'+ekiMode+' · кубик '+ekiDie+'</div><div class="wordbox"><div class="word">'+esc(ekiWord)+'</div></div><div class="timer" id="timer">'+Math.ceil(ekiSeconds)+'</div><div class="actions"><button class="primary" id="toggle" onclick="ekiTimer()">'+(running?'Пауза':'Старт / продолжить')+'</button><button onclick="ekiFinish(true)">Выполнено</button><button onclick="ekiFinish(false)">Не выполнено</button></div>')+'</div><button onclick="ekiSetup()">Начать заново</button>');
}
function ekiRoll(){ekiDie=1+Math.floor(Math.random()*6);let cell=Math.min(30,ekiPos[ekiTeam]+ekiDie);ekiMode=ekiTasks[(cell-1)%6];ekiWord=words['Общие'][Math.floor(Math.random()*words['Общие'].length)];ekiPhase='task';ekiSeconds=60;running=false;ekiRender()}
function ekiTimer(){if(running){ekiSeconds=Math.max(0,(deadline-Date.now())/1000);running=false;stopClock()}else{if(ekiSeconds<=0)ekiSeconds=60;deadline=Date.now()+ekiSeconds*1000;running=true;clock=setInterval(()=>{ekiSeconds=Math.max(0,(deadline-Date.now())/1000);let e=document.querySelector('#timer');if(e)e.textContent=Math.ceil(ekiSeconds);if(!ekiSeconds){running=false;stopClock();document.querySelector('#toggle').textContent='Время вышло'}},80)}document.querySelector('#toggle').textContent=running?'Пауза':'Старт / продолжить'}
function ekiFinish(ok){stopClock();running=false;if(ok)ekiPos[ekiTeam]=Math.min(30,ekiPos[ekiTeam]+ekiDie);if(ekiPos[ekiTeam]===30){scores[ekiTeam]++;saveState();alert('Победила '+teams[ekiTeam]);ekiSetup();return}ekiTeam=1-ekiTeam;ekiPhase='roll';ekiRender()}

function saveState(){try{localStorage.setItem('family-games-scores',JSON.stringify({teams,scores}))}catch(e){}}
function loadState(){try{let s=JSON.parse(localStorage.getItem('family-games-scores'));if(s&&Array.isArray(s.teams)&&s.teams.length===2&&Array.isArray(s.scores)&&s.scores.length===2){teams=s.teams.map(String);scores=s.scores.map(n=>Number(n)||0)}}catch(e){}}
function help(){dialog('Как играть','<div style="max-height:60vh;overflow:auto"><p>Один ведущий открывает зал и показывает вкладку в Телемосте. Остальные смотрят трансляцию и отвечают голосом. Если открыть сайт отдельно, у каждого будет своё поле.</p><p><strong>Кодовые имена</strong> Капитаны дают подсказки. Скопируйте ключ каждой команды и отправьте капитану лично. Открывайте угаданные карты нажатием.</p><p><strong>Alias</strong> Объясняйте слова без однокоренных слов. Ведущий запускает таймер и отмечает ответы.</p><p><strong>Шляпа</strong> Один набор проходит трижды. Сначала объясняйте, затем одним словом, затем жестами.</p><p><strong>Крокодил</strong> Показывайте слово жестами без звуков.</p><p><strong>Своя игра</strong> Выберите тему и стоимость, откройте ответ и начислите очки.</p><p><strong>Экивоки</strong> Бросьте кубик и выполните задание клетки. Лепку можно показать руками или заменить рисунком.</p><p><strong>Время — деньги</strong> Забаньте темы, выберите категорию и проведите два захода. Пас отнимает 3 секунды.</p></div>',()=>{})}
loadState();home();

async function loadVision(stream,status){
 if(visionLoading||!stream)return;
 visionLoading=true;const epoch=captureEpoch;let instance=null;
 try{
  const base=new URL('vision/',location.href);
  const {FaceDetector:MediaFaceDetector,FilesetResolver}=await import(new URL('vision_bundle.mjs',base).href);
  const files=await FilesetResolver.forVisionTasks(new URL('wasm',base).href);
  instance=await MediaFaceDetector.createFromOptions(files,{baseOptions:{modelAssetPath:new URL('face.tflite',base).href,delegate:'CPU'},runningMode:'VIDEO',minDetectionConfidence:0.5});
  if(capture!==stream||epoch!==captureEpoch){instance.close();return}
  visionDetector=instance;
 }catch(e){if(instance)try{instance.close()}catch(_){}}
 finally{if(epoch===captureEpoch)visionLoading=false}
}

function jackboxHelp(){dialog('Как запустить Jackbox','<div style="max-height:60vh;overflow:auto"><p>Установите купленный набор Jackbox Party на компьютер ведущего. Достаточно одной копии игры.</p><p>Запустите игру и откройте лобби. В Телемосте нажмите «Показать экран» и выберите окно Jackbox. Включите передачу звука.</p><p>Игроки открывают jackbox.tv на телефонах и вводят четырёхбуквенный код с экрана. Ведущему для ответов тоже нужен отдельный телефон или браузер на другом устройстве.</p><p>Проверьте язык и число игроков выбранной игры. При задержке видео дождитесь, пока все увидят вопрос.</p><p><a href="https://www.jackboxgames.com/how-to-play" target="_blank" rel="noopener">Официальная инструкция Jackbox</a></p></div>',()=>{})}
