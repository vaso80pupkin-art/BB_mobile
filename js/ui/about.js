/* Добавляйте поставленные видео в ABOUT_MEDIA. Пустой список не создаёт сетевых запросов. */
const ABOUT_MEDIA=[];
function renderAboutProject(container){
    container.innerHTML = `
      <div class="about-text">
        <h3>Bloodborne: Hunter's Nightmare</h3>
        <p>Мрачная охота в проклятом городе Ярнам. Тёмные венецианские коридоры, готические аркады и бесконечный дождь. Ты — Охотник, и ночь только начинается.</p>
        <p>Испытай безумный бой, парирования и кровавую ярость Зверя внутри. Найди своё место в Кошмаре Охотника.</p>
        <h3>ЭТАПЫ ПЕРЕРАБОТКИ МИРА</h3>
        <ol class="build-stages">
          <li><b>Часовня Идон</b> — готические своды, фактурный камень, холодные витражи, мокрый пол и живое пламя на алтаре.</li>
          <li><b>Улицы Ярнама</b> — дождливые переулки, туман, отражающие лужи и тёплые фонари.</li>
          <li><b>Горный перевал</b> — ледяная дымка, скальные выступы и опасные открытые тропы.</li>
          <li><b>Паучий замок</b> — холодный лунный свет, готические детали, паутина и коконы.</li>
        </ol>
        <p><b>Автор:</b> Кравчук Андрей<br><b>Инструменты разработки:</b> Manus, Codex</p>
        <div id="aboutMedia"></div>
        <p class="about-controls">
          <b class="about-controls-heading">УПРАВЛЕНИЕ:</b><br>
          • Левый стик — движение<br>
          • <b>Свайп по пустой части экрана</b> — поворот камеры<br>
          • <b>Двойной тап по пустой части</b> — перекат<br>
          • Долгое нажатие атаки — зарядка (×3 урона)<br>
          • Кнопки справа — атака, выстрел, уклонение, трансформация<br>
          • Зелья и инструменты — внизу
        </p>
      </div>
      <div class="about-text ver">Complete Edition • v1.2</div>
    `;
  const media=container.querySelector('#aboutMedia');
  ABOUT_MEDIA.forEach(entry=>{
    const video=document.createElement('video');
    video.className='about-showcase';video.controls=true;video.playsInline=true;video.preload='none';
    video.setAttribute('aria-label',entry.label||'Видео об игре');
    video.src=assetUrl(entry.path);
    media.appendChild(video);
  });
}
