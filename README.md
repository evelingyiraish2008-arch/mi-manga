# Mi Manga 📕

Tus manhwas y mangas, organizados: lo que lees, lo que quieres leer, autores, notas, colecciones y estadísticas.

Nació de [Mi Mundo](https://github.com/evelingyiraish2008-arch/y) y ahora es independiente: **solo manhwa, manga y manhua**.

## Estado

Base técnica lista (copiada de Mi Biblioteca y adaptada a capítulos):

- Datos propios (IndexedDB `mi_manga_db`), sin mezclarse con las demás apps.
- Progreso por **capítulos**, tipo (manhwa, manga, manhua, webtoon, novela web) y estado de publicación.
- "Rellenar datos" busca en **AniList** (el manhwa coreano sale primero).
- Pruebas unitarias en verde. Las pruebas de extremo a extremo (e2e) siguen adaptándose y están desactivadas en CI hasta terminar.

## Probar y publicar

Es HTML/CSS/JS sin compilar: abre `index.html` o publica con GitHub Pages (`.github/workflows/pages.yml`).

```
npm install
npm run test:unit
```
