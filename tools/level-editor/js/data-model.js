const NS='http://www.w3.org/2000/svg';
const $=id=>document.getElementById(id);
const svg=$('map');
const H='class="editor-highlight"';

/* ================= ДАННЫЕ ПО УМОЛЧАНИЮ ================= */
const SAFE=['Нет — безопасная зона','—'];

/* Объекты level design. Координаты x/z задаются относительно центра комнаты,
   y — относительно пола. Масштаб общий, но может быть разным по осям. */
const LEVEL_OBJECT_TYPES=[
  ['enemy','Враг'],['boss','Босс'],['bat','Летучие мыши'],['lantern','Фонарь'],
  ['chest','Сундук'],['item','Предмет'],['blood-puddle','Лужа крови'],
  ['bench','Скамейка'],['barrel','Бочка'],['crate','Ящик'],['door','Дверь/ворота'],
  ['lever','Рычаг'],['lift','Лифт'],['rope','Верёвочная лестница'],
  ['stair','Лестница'],['decoration','Декорация']
];
const DEFAULT_LEVEL_OBJECT={type:'decoration',name:'Новый объект',x:0,y:0,z:0,rotation:0,scale:{x:1,y:1,z:1},variant:'default',enemyType:'',amount:1,collidable:false,enabled:true};
function normalizeLevelObject(object,index=0){
  const source=object&&typeof object==='object'?object:{};
  const scale=source.scale&&typeof source.scale==='object'?source.scale:{};
  return {
    ...DEFAULT_LEVEL_OBJECT,...source,id:source.id||'object-'+index,
    x:Number.isFinite(source.x)?source.x:0,y:Number.isFinite(source.y)?source.y:0,z:Number.isFinite(source.z)?source.z:0,
    rotation:Number.isFinite(source.rotation)?source.rotation:0,
    scale:{x:Number.isFinite(scale.x)?scale.x:1,y:Number.isFinite(scale.y)?scale.y:1,z:Number.isFinite(scale.z)?scale.z:1}
  };
}
function roomObjects(room){
  if(!Array.isArray(room.objects))room.objects=[];
  room.objects=room.objects.map(normalizeLevelObject);
  return room.objects;
}
function defaultRoomGrid(){
  return Array.from({length:9},(_,z)=>Array.from({length:9},(_,x)=>(x===0||z===0||x===8||z===8)?1:0));
}
function ensureRoomGeometry(room){
  if(!Array.isArray(room.grid)||room.grid.length!==9||room.grid.some(row=>!Array.isArray(row)||row.length!==9))room.grid=defaultRoomGrid();
  room.grid=room.grid.map(row=>row.map(cell=>cell?1:0));
  if(!room.doors||typeof room.doors!=='object')room.doors={north:false,east:false,south:false,west:false};
  ['north','east','south','west'].forEach(side=>{room.doors[side]=!!room.doors[side];});
  if(room.doorCells&&typeof room.doorCells==='object'){
    ['north','east','south','west'].forEach(side=>{room.doorCells[side]=Array.isArray(room.doorCells[side])?[...new Set(room.doorCells[side].filter(index=>Number.isInteger(index)&&index>=0&&index<9))]:[];});
  }
  return room;
}

const RAW={
 floors:[
  {id:'base',title:'ЦОКОЛЬ',stage:1,stageName:'СТАРТ · ЭТАП 1',cx:800,cy:1280,color:'#376376',edge:'#8ec3d5',
   description:'Стартовая зона и первый фонарь. Центральная петля связывает вход, зал и переходы; короткий боковой коридор заканчивается тупиком.',
   rooms:[
    ['Вход',0,0,'start','2 заражённых горожанина (слабые, учат бою)','Ампула крови ×1'],
    ['Склеп',1,0,'room','3–4 крысы-падальщика из стен','Эхо крови ×2'],
    ['Тайник',2,0,'secret-dead','Нет — награда за поиск','Руна/камень улучшения (редкий)'],
    ['Колодец',0,1,'room','2 горожанина с вилами у воды','Ртутные пули ×5'],
    ['Центр',1,1,'room','Гончая + 1–2 горожанина (первый «арена-бой»)','Ампула крови ×2'],
    ['Арсенал',2,1,'room','1 вооружённый горожанин-страж','Оружие 2-го типа или патроны ×10'],
    ['Фонарь',0,2,'lantern',SAFE[0],SAFE[1]],
    ['Лифт',1,2,'lift','Нет — механизм лифта','—'],
    ['Верёвочная',2,2,'rope','1 горожанина-часовой у лестницы','Эхо крови ×1']
   ],
   edges:[[0,1],[1,2],[0,3],[3,4],[4,5],[3,6],[4,7],[5,8],[7,8],[6,7]]},

  {id:'f1',title:'1-Й ЭТАЖ',stage:1,stageName:'ЭТАП 1 · БОСС-ЗАТВОР',cx:800,cy:1040,color:'#4b754f',edge:'#acd492',
   description:'Первый этаж открывается из цоколя. Галерея и архив образуют обходную петлю; боссовая дверь закрывает только подъём к этапу 2.',
   rooms:[
    ['Подъём',0,0,'room','2 горожанина с факелами','Ампула крови ×1'],
    ['Галерея',1,0,'room','Волна: 3 горожанина с двух сторон','Ртутные пули ×5'],
    ['Тайник',2,0,'secret-dead','Нет — награда за поиск','Редкая руна или ключ-артефакт'],
    ['Лифт',0,1,'lift','1 страж у рычага','—'],
    ['Двор',1,1,'room','Гончая ×2 + горожанин (развилка боя)','Эхо крови ×3'],
    ['Архив',2,1,'room','2 прокажённых из шкафов (засада)','Свиток/подсказка, ампула ×1'],
    ['Фонарь',0,2,'lantern',SAFE[0],SAFE[1]],
    ['Верёвочная',1,2,'rope','1 часовой','Ампула крови ×1'],
    ['Босс',2,2,'boss','Босс этажа + 0–2 приспешника','Награда: открывает подъём на 2-й этаж, много эха']
   ],
   edges:[[0,1],[1,2],[0,3],[3,4],[4,5],[3,6],[4,7],[5,8],[7,8],[6,7]]},

  {id:'f2',title:'2-Й ЭТАЖ',stage:2,stageName:'ЭТАП 2 · ВОСТОЧНОЕ РАСШИРЕНИЕ',cx:800,cy:800,color:'#997348',edge:'#efc47b',
   description:'Внешняя зона уходит за восточную грань блока. Маршрут делает два поворота, обходит обрыв и возвращается зелёным шорткатом в основную петлю.',
   rooms:[
    ['Подъём',0,0,'room','2 горожанина-охотника','Ампула крови ×1'],
    ['Зал',1,0,'room','3 заражённых + 1 крепкий «элита»','Ртутные пули ×6'],
    ['Тайник',2,0,'secret-dead','Нет — награда за поиск','Редкая руна'],
    ['Лифт',0,1,'lift','1 страж лифта','—'],
    ['Перекрёсток',1,1,'room','Гончие ×2 + звероподобный (развилка)','Эхо крови ×3'],
    ['Галерея',2,1,'room','2 вороны-падальщика + 1 горожанин','Ампула крови ×2'],
    ['Фонарь',0,2,'lantern',SAFE[0],SAFE[1]],
    ['Верёвочная',1,2,'rope','1 часовой','Эхо крови ×1'],
    ['Босс',2,2,'boss','Босс этажа + приспешники','Награда: подъём на 3-й этаж']
   ],
   edges:[[0,1],[1,2],[0,3],[3,4],[4,5],[3,6],[4,7],[5,8],[7,8],[6,7]]},

  {id:'f3',title:'3-Й ЭТАЖ',stage:3,stageName:'ЭТАП 3 · ЗАПАДНОЕ ЗЕРКАЛО',cx:800,cy:560,color:'#66578b',edge:'#c1b1ee',
   description:'Внешняя зона зеркально перенесена на запад. Комнаты переходят в уступы и мост над разрывом; короткий проход возвращает к другому крылу основной петли.',
   rooms:[
    ['Подъём',0,0,'room','2 церковных стража','Ампула крови ×2'],
    ['Крыло',1,0,'room','3 стража + 1 жрец-заклинатель','Ртутные пули ×6'],
    ['Тайник',2,0,'secret-dead','Нет — награда за поиск','Редкая руна/материал'],
    ['Лифт',0,1,'lift','1 страж лифта','—'],
    ['Круглый зал',1,1,'room','Круглый бой: 4 врага волнами','Эхо крови ×4'],
    ['Галерея',2,1,'room','2 жреца на балконах (дальний огонь)','Ампула крови ×2'],
    ['Фонарь',0,2,'lantern',SAFE[0],SAFE[1]],
    ['Верёвочная',1,2,'rope','1 часовой','Ампула крови ×1'],
    ['Босс',2,2,'boss','Босс этажа + 1–2 приспешника','Награда: подъём на 4-й этаж']
   ],
   edges:[[0,1],[1,2],[0,3],[3,4],[4,5],[3,6],[4,7],[5,8],[7,8],[6,7]]},

  {id:'f4',title:'4-Й ЭТАЖ',stage:4,stageName:'ЭТАП 4 · ДВОЙНОЕ ЗЕРКАЛО',cx:800,cy:320,color:'#8c505c',edge:'#eeabb3',
   description:'На верхнем уровне добавлены две внешние ветви на противоположных сторонах основного блока. После босса 4-го этажа открывается отдельная арена финального босса.',
   rooms:[
    ['Подъём',0,0,'room','2 охотника-отступника','Ампула крови ×2'],
    ['Неф',1,0,'room','Длинный зал: 4 врага поочерёдно','Ртутные пули ×8'],
    ['Тайник',2,0,'secret-dead','Нет — награда за поиск','Редкая руна высшего уровня'],
    ['Лифт',0,1,'lift','1 элитный страж','—'],
    ['Перекрёсток',1,1,'room','2 охотника + 1 кровавое чудовище','Эхо крови ×5'],
    ['Галерея',2,1,'room','3 элитных врага (самая плотная комната)','Ампула крови ×3'],
    ['Фонарь',0,2,'lantern',SAFE[0],SAFE[1]],
    ['Верёвочная',1,2,'rope','1 элитный часовой','Ампула крови ×1'],
    ['Босс 4',2,2,'boss','Босс 4-го этажа','Награда: открывает финальную арену']
   ],
   edges:[[0,1],[1,2],[0,3],[3,4],[4,5],[3,6],[4,7],[5,8],[7,8],[6,7]]}
 ],

 wings:[
  {id:'wing2',stage:2,title:'ЭТАП 2 · ВОСТОК',cx:1300,cy:820,color:'#756293',edge:'#c3b4e6',shape:'east',
   rooms:[['Выход',0,0,'room','2 вороны + 1 горожанин','Ампула ×1'],
          ['Поворот',1,0,'room','Засада: 3 врага на повороте','Эхо крови ×2'],
          ['Мост',2,1,'room','1 страж моста (риск падения)','Ртутные пули ×4'],
          ['Уступ',1,2,'room','2 падальщика у обрыва','Редкая руна'],
          ['Шорткат',0,2,'shortcut','Нет — безопасный выход','Открытый шорткат, ампула ×1']],
   edges:[[0,1],[1,2],[2,3],[3,4],[4,0],[1,3]],shortcuts:[[3,4]]},

  {id:'wing3',stage:3,title:'ЭТАП 3 · ЗАПАД',cx:305,cy:580,color:'#756293',edge:'#c3b4e6',shape:'west',
   rooms:[['Выход',2,0,'room','2 церковных стража','Ампула ×1'],
          ['Поворот',1,0,'room','Засада: 3 врага + жрец','Эхо крови ×3'],
          ['Мост',0,1,'room','Страж моста','Ртутные пули ×5'],
          ['Уступ',1,2,'room','2 жреца на уступе','Редкая руна'],
          ['Шорткат',2,2,'shortcut','Нет — безопасный выход','Открытый шорткат, ампула ×1']],
   edges:[[0,1],[1,2],[2,3],[3,4],[4,0],[1,3]],shortcuts:[[3,4]]},

  {id:'wing4a',stage:4,title:'4 · СЕВЕРНОЕ КРЫЛО',cx:1265,cy:290,color:'#80648a',edge:'#d0b2dc',shape:'east',
   rooms:[['Склон',0,0,'room','2 охотника','Ампула ×2'],
          ['Поворот',1,0,'room','Засада: 3 элитных врага','Эхо крови ×4'],
          ['Мост',2,1,'room','Элитный страж моста','Ртутные пули ×6'],
          ['Шорткат',1,2,'shortcut','Нет — безопасный выход','Открытый шорткат, ампула ×1']],
   edges:[[0,1],[1,2],[1,3]],shortcuts:[[1,3]]},

  {id:'wing4b',stage:4,title:'4 · ЮЖНОЕ КРЫЛО',cx:305,cy:390,color:'#80648a',edge:'#d0b2dc',shape:'west',
   rooms:[['Порог',2,0,'room','2 охотника-отступника','Ампула ×2'],
          ['Развилка',1,0,'room','Развилка: 3 врага с разных сторон','Эхо крови ×4'],
          ['Уступ',0,1,'room','2 элитных на уступе','Редкая руна'],
          ['Шорткат',1,2,'shortcut','Нет — безопасный выход','Открытый шорткат, ампула ×1']],
   edges:[[0,1],[1,2],[1,3]],shortcuts:[[1,3]]}
 ]
};

/* ================= МОДЕЛЬ ================= */
let uidCounter=0;
function newRoomId(){
  const used=new Set();
  state.floors.forEach(f=>f.rooms.forEach(r=>used.add(r.id)));
  state.wings.forEach(w=>w.rooms.forEach(r=>used.add(r.id)));
  let id;do{id='r'+(++uidCounter);}while(used.has(id));
  return id;
}

function expand(raw){
  const st={
    version:1,
    stageButtons:[{key:'all',label:'Вся карта'},{key:'1',label:'Этап 1'},{key:'2',label:'Этап 2'},{key:'3',label:'Этап 3'},{key:'4',label:'Этап 4'},{key:'final',label:'Финал'}],
    kindButtons:[{key:'all',label:'Все типы'},{key:'secret',label:'Секреты'},{key:'shortcut',label:'Шорткаты'},{key:'boss',label:'Боссы'}],
    floors:[],wings:[]
  };
  raw.floors.forEach(f=>{
    const rooms=f.rooms.map((a,i)=>ensureRoomGeometry({id:f.id+'-'+i,name:a[0],c:a[1],r:a[2],kind:a[3]||'room',enemies:a[4]||'—',items:a[5]||'—',objects:[]}));
    st.floors.push({id:f.id,title:f.title,stage:f.stage,stageName:f.stageName,cx:f.cx,cy:f.cy,color:f.color,edge:f.edge,
      description:f.description,rooms:rooms,edges:f.edges.map(p=>[rooms[p[0]].id,rooms[p[1]].id])});
  });
  raw.wings.forEach(w=>{
    const rooms=w.rooms.map((a,i)=>ensureRoomGeometry({id:w.id+'-'+i,name:a[0],c:a[1],r:a[2],kind:a[3]||'room',enemies:a[4]||'—',items:a[5]||'—',objects:[]}));
    st.wings.push({id:w.id,stage:w.stage,title:w.title,cx:w.cx,cy:w.cy,color:w.color,edge:w.edge,shape:w.shape,rooms:rooms,
      edges:w.edges.map(p=>[rooms[p[0]].id,rooms[p[1]].id]),
      shortcuts:(w.shortcuts||[]).map(p=>[rooms[p[0]].id,rooms[p[1]].id])});
  });
  return st;
}
const defaultState=()=>expand(RAW);

const KIND_STYLE={
  'room':{fill:'#1d292e'},
  'start':{fill:'#2b3a33',stroke:'#9fd8b8'},
  'lantern':{fill:'#42391f',stroke:'#ffd17b'},
  'lift':{fill:'#1d292e',stroke:'#e7ece3'},
  'rope':{fill:'#2b2a1f',stroke:'#eacb86'},
  'boss':{fill:'#572f2b',stroke:'#f2a06c'},
  'secret':{fill:'#3a2844',stroke:'#d4a9e8'},
  'secret-dead':{fill:'#3a2844',stroke:'#d4a9e8'},
  'dead':{fill:'#3a2b28',stroke:'#e0a08a'},
  'shortcut':{fill:'#293c2d',stroke:'#a9d38f'}
};
const KINDS=[['room','Обычная комната'],['start','Старт'],['lantern','Фонарь возрождения'],['lift','Лифт'],
  ['rope','Верёвочная лестница'],['boss','Босс'],['secret','Секрет'],['dead','Тупик'],
  ['secret-dead','Секрет · тупик'],['shortcut','Шорткат']];
const kindNames={room:'обычная комната',lantern:'фонарь возрождения',lift:'лифт',rope:'верёвочная лестница',boss:'босс',
  start:'старт',secret:'секрет','secret-dead':'секрет · тупик',dead:'тупик',shortcut:'шорткат'};
