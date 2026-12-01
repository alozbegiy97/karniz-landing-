# Карниз

Демо-лендинг строительной компании в Оше на русском и кыргызском языках.

![Превью](<src/app/(ru)/opengraph-image.jpg>)

**Это демо-проект.** Компания, цены, сроки и условия показаны для примера.

## Что внутри

- 3D-дом в шапке собирается при прокрутке, в конце наступает вечер и загорается свет
- две языковые версии: `/` и `/ky`
- проекты, 3D-визуализации, цены, график стройки, вопросы
- форма открывает чат в Telegram с готовым сообщением
- адаптация под телефон, учёт настройки «уменьшить движение»

## Скриншоты

Дом собирается при прокрутке:

| Начало | Сборка | Финал |
| --- | --- | --- |
| ![Дом разобран на слои](docs/screenshots/hero.jpg) | ![Второй этаж встаёт на место](docs/screenshots/build.jpg) | ![Вечер, в окнах горит свет](docs/screenshots/evening.jpg) |

Проекты и цены:

| Проекты | Цены |
| --- | --- |
| ![Три проекта домов](docs/screenshots/projects.jpg) | ![Примерные цены и состав работ](docs/screenshots/prices.jpg) |

Кыргызская версия на телефоне:

<img src="docs/screenshots/mobile-ky.jpg" alt="Кыргызская версия на телефоне" width="280">

## Стек

Next.js 16, React 19, TypeScript, Three.js, GSAP ScrollTrigger, Tailwind CSS 4.

## Запуск

Нужен Node.js 22 или новее.

```bash
npm install
npm run dev
```

Сайт откроется на http://localhost:3000.

Проверка и production-сборка:

```bash
npm run lint
npm run build
npm run start
```

## Настройка

| Что | Где |
| --- | --- |
| Контакты и демо-режим | `src/lib/site.ts` |
| Тексты на двух языках | `src/lib/content.ts` |
| Фото проектов и рендеры | `src/images` |
| 3D-дом | `src/components/hero/house-scene.ts` |
| Публичный адрес сайта | переменная окружения `SITE_URL` |

Для реальной компании поставьте `demo: false`, укажите настоящие контакты, цены и условия.

## Изображения

Фото домов с Unsplash по [лицензии Unsplash](https://unsplash.com/license):
[Скат](https://unsplash.com/photos/oHwBUzeW-Hc),
[Выступ](https://unsplash.com/photos/YhXZhD0ATD0),
[Горизонт](https://unsplash.com/photos/d2hYqpR0YS0).

Рендеры `render-*.jpg` и логотип сделаны для этого проекта.
