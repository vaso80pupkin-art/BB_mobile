/* === ИЗМЕНЕНИЕ: Список треков теперь ссылается на MP3 файлы === */
const MUSIC_TRACKS = [
  { name:'Hunter', file: GameAssets.music.hunter },
  { name:'BloodMoon', file: GameAssets.music.bloodMoon },
  { name:'2Pac', file: GameAssets.music.hunt }
];

// Только последний запрос может менять состояние проигрывателя.
let musicPlayRequestId = 0;
let musicPlaybackWanted = false;

function prepareMusicTrack(trackIdx=currentMusicTrack) {
    if (!Number.isInteger(trackIdx) || trackIdx < 0 || trackIdx >= MUSIC_TRACKS.length) return false;
    if (!musicAudio) musicAudio = new Audio();
    const trackUrl = assetUrl(MUSIC_TRACKS[trackIdx].file);
    musicAudio.preload = 'auto';
    musicAudio.loop = true;
    musicAudio.volume = musicVolume;
    if (musicAudio.src !== trackUrl) {
        musicPlayRequestId++;
        musicActive = false;
        musicAudio.pause();
        musicAudio.src = trackUrl;
        musicAudio.load();
    }
    return true;
}

function playMusicFile(trackIdx) {
    // MP3 играет через HTMLAudioElement, независимо от AudioContext звуков SFX.
    if (!Number.isInteger(trackIdx) || trackIdx < 0 || trackIdx >= MUSIC_TRACKS.length) return false;
    musicPlayRequestId++;
    musicPlaybackWanted = true;
    musicActive = false;
    try {
        // Остановить старый поток до смены src/load, даже если его play() ещё ожидает.
        if (musicAudio) musicAudio.pause();
        if (!prepareMusicTrack(trackIdx)) return false;
        const activeRequestId = musicPlayRequestId;
        const audio = musicAudio;
        const trackUrl = audio.src;
        currentMusicTrack = trackIdx;
        if (audio.readyState > 0) audio.currentTime = 0;
        // Без await: сохранить пользовательский жест для мобильного Chrome.
        const playRequest = audio.play();
        const isCurrent = () => activeRequestId === musicPlayRequestId && musicAudio === audio && audio.src === trackUrl;
        if (playRequest && typeof playRequest.then === 'function') {
            playRequest.then(() => {
                if (isCurrent()) musicActive = !audio.paused;
            }).catch(error => {
                if (!isCurrent()) return;
                if (error && error.name === 'AbortError') {
                    window.setTimeout(() => {
                        if (!isCurrent() || !musicPlaybackWanted) return;
                        const retry = audio.play();
                        if (retry && typeof retry.catch === 'function') retry.catch(() => {});
                    },0);
                    return;
                }
                musicActive = false;
                console.warn('[BB] Не удалось запустить фоновую музыку:', error);
            });
        } else {
            musicActive = !audio.paused;
        }
        return true;
    } catch(error) {
        // Синхронная ошибка загрузки/seek/play не должна прерывать обработчик меню.
        musicActive = false;
        console.warn('[BB] Не удалось переключить фоновую музыку:', error);
        return false;
    }
}

function stopMusic() {
    musicPlayRequestId++;
    musicPlaybackWanted = false;
    musicActive = false;
    if (musicAudio) {
        musicAudio.pause();
        if (musicAudio.readyState > 0) musicAudio.currentTime = 0;
    }
}

function setMusicTrack(idx) {
    // Выбор темы запускает её и при pending/ошибке предыдущего play().
    return playMusicFile(idx);
}
