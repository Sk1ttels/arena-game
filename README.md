# Арена

3D-гра на виживання: орди ворогів, боси, 11 класів героїв, 7 світів, ульти й супервміння. На сьомій хвилині приходить Володар Арени.

**Грати в браузері:** https://sk1ttels.github.io/arena-game/ · **У Telegram:** [@OrbitWWbot](https://t.me/OrbitWWbot?startapp=g_arena)

**English:** a free 3D survival game with hordes, bosses, 11 heroes and 7 worlds. [Play in your browser](https://sk1ttels.github.io/arena-game/), no download needed. The game switches to English automatically, or press EN in the menu.

![Бій](docs/fight.png)
![Боси](docs/bosses.png)
![Світи](docs/worlds.png)

## Завантажити програму

| Пристрій | Файл |
| --- | --- |
| Телефон, Android 8 і новіші | [Arena.apk](https://github.com/Sk1ttels/arena-game/releases/latest/download/Arena.apk) |
| Windows | [Arena-Windows.exe](https://github.com/Sk1ttels/arena-game/releases/latest/download/Arena-Windows.exe) |
| Linux (Ubuntu, Debian, Mint) | [Arena-Linux.deb](https://github.com/Sk1ttels/arena-game/releases/latest/download/Arena-Linux.deb) |

Інтернет для гри не потрібен, лише таблиця рекордів працює тільки на сайті. Windows і Android можуть попередити про невідомого видавця, бо програма не з магазину.

## На телефоні в браузері

Відкрий те саме посилання в браузері телефона. Гра горизонтальна. Ліворуч джойстик, праворуч ульта й ривок, унизу будівлі. Через меню браузера гру можна додати на головний екран: вона відкриватиметься як застосунок і працюватиме без інтернету.

## Запуск із коду

Потрібен [Node.js](https://nodejs.org).

```
git clone https://github.com/Sk1ttels/arena-game.git
cd arena-game
npm install
npm start
```

## Керування

| Клавіша | Дія |
| --- | --- |
| WASD, стрілки або миша | рух |
| Shift | ривок |
| Пробіл | ульта |
| Esc | пауза |
| M | звук |
| F11 або кнопка в меню | на весь екран |

Стріляє герой сам. Якщо гра гальмує, у налаштуваннях постав «Графіка: Швидка».

Зроблено на [Three.js](https://threejs.org) (ліцензія MIT, `three-LICENSE.txt`).
