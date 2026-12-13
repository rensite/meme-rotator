(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MemeRotator = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const CACHE_KEY = 'meme-rotator-selection-v1';
  const CACHE_DURATION_MS = 30 * 60 * 1000;

  function selectMeme({ storage, now = Date.now(), random = Math.random, count = 20 }) {
    try {
      const cached = JSON.parse(storage.getItem(CACHE_KEY));
      if (
        Number.isInteger(cached.index) &&
        cached.index >= 0 &&
        cached.index < count &&
        Number.isFinite(cached.expiresAt) &&
        cached.expiresAt > now
      ) {
        return cached.index;
      }
    } catch (_) {}

    const index = Math.min(Math.floor(random() * count), count - 1);
    try {
      storage.setItem(CACHE_KEY, JSON.stringify({
        index,
        expiresAt: now + CACHE_DURATION_MS,
      }));
    } catch (_) {}
    return index;
  }

  function init() {
    const descriptions = [
      'Кот в очках: «А домашку кто делать будет? Ты!»',
      'Мужчина указывает: «Хватит сканять QR-коды! Открывай учебник!»',
      'Дог с телефоном: «Думал, тут халява? А тут учёба!»',
      'Капибара с книгой: «Сидишь, QR-коды сканируешь… А учиться кто будет?»',
      'Игровой экран: «Скан QR-кода: +0 к знаниям, +100 к прокрастинации»',
      'Сова у доски: «Угадай, кто сейчас отвлекается? Правильно, ты! Учись!»',
      'Улыбающийся студент: «Сканируем, да? А экзамен сам себя не сдаст!»',
      'Пингвин с линейкой: «Попался! Телефон в карман, мозги в работу»',
      'Ошибка 404: «Ответов нет. Закрывай камеру — открывай конспект!»',
      'Кот за партой: «Сидишь тут, QR-коды тыкаешь… Иди учись!»',
      'Енот с лупой: «Опять QR-код? А параграф кто читать будет?»',
      'Гусь: «Кыш от телефона! Иди учись!»',
      'Ленивец с телефоном: «Ты сканируешь, а время на контрольную тикает…»',
      'Мускулистый дог: «Не отвлекайся на коды, качай мозги!»',
      'Рыцарь: «Стой! Дальше прохода нет, пока не выучишь тему!»',
      'Лягушка-волшебник: «Вижу будущее… В нём ты закрываешь телефон и учишься!»',
      'Экран загрузки: «Загрузка ответов отменена. Включай голову!»',
      'Голубь: «Курлык? Снова отвлекаешься? Учись!»',
      'Хомяк: «Я уже всё выучил, а ты ещё QR-коды тыкаешь!»',
      'Кот-учитель: «Телефоны убрали, работаем!»',
    ];
    const index = selectMeme({ storage: window.localStorage });
    const number = String(index + 1).padStart(2, '0');
    const image = document.getElementById('meme');
    document.getElementById('desktop-source').srcset = `images/meme-${number}.webp`;
    document.getElementById('mobile-source').srcset = `images/mobile/meme-${number}.webp`;
    image.src = `images/meme-${number}.webp`;
    image.alt = descriptions[index];
    document.getElementById('meme-link').href = image.src;
  }

  return { CACHE_KEY, CACHE_DURATION_MS, selectMeme, init };
});

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', MemeRotator.init);
}
