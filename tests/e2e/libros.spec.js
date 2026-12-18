'use strict';
const { test, expect } = require('@playwright/test');
const { openApp, goTo, stored, reloadSaved } = require('./helpers');

test('menú solo de manhwas y datos propios', async ({ page }) => {
    const errors = await openApp(page);
    for (const n of ['home', 'books', 'persons', 'queue', 'collections', 'stats', 'notes', 'settings']) await goTo(page, n);
    for (const n of ['series', 'anime', 'manhwa', 'bl', 'couples', 'emission']) await expect(page.locator(`.sidebar [data-nav="${n}"]`)).toHaveCount(0);
    expect(await page.evaluate(() => appData.works.every(w => w.type === 'manhwa'))).toBe(true);
    expect(errors).toEqual([]);
});

test('un manhwa de saga con su formato se guarda, se filtra y se busca', async ({ page }) => {
    await openApp(page);
    await page.evaluate(() => openWorkModal('manhwa'));
    await page.fill('#f_title', 'El Bosque Oscuro');
    await page.selectOption('[data-field="bookFormat"]', 'Manga');
    await page.fill('[data-field="saga"]', 'Berserk');
    await page.fill('[data-field="sagaNumber"]', '2');
    await page.click('#workSaveBtn');
    const w = (await stored(page)).works.find(x => x.title === 'El Bosque Oscuro');
    expect(w).toMatchObject({ bookFormat: 'Manga', saga: 'Berserk', sagaNumber: 2 });
    await goTo(page, 'books');
    if (!(await page.locator('#booksFormatFilter').isVisible())) await page.locator('[data-toggle-filters="booksFilterBar"]').click(); // en el móvil los filtros se pliegan
    await page.selectOption('#booksFormatFilter', 'Manga');
    await expect(page.locator('#booksGrid .work-item')).toHaveCount(1);
    await expect(page.locator('#booksGrid .work-item')).toContainText('El Bosque Oscuro');
    await expect(page.locator('#booksGrid .work-item .pill', { hasText: '#2' })).toHaveCount(1);
    await page.selectOption('#booksFormatFilter', 'all');
    await page.fill('#booksSearch', 'saga:berserk');
    await expect(page.locator('#booksGrid .work-item')).toHaveCount(1);
});

test('importar una copia de Mi Mundo deja solo los manhwas y sus autores', async ({ page }) => {
    await openApp(page);
    page.on('dialog', d => d.accept());
    const backup = {
        works: [
            { id: 'b1', type: 'manhwa', title: 'Manhwa importado', author: 'Autora', status: 'terminado' },
            { id: 's1', type: 'series', title: 'Serie que no entra', status: 'viendo' },
            { id: 'm1', type: 'anime', title: 'Manhwa que no entra', status: 'leyendo' }
        ],
        persons: [{ id: 'pa', name: 'Autora', type: 'author' }, { id: 'px', name: 'Actor', type: 'actor' }],
        couples: [{ id: 'k', name: 'A & B' }], collections: [{ id: 'c', name: 'Mezcla', items: ['b1', 's1'] }], notes: []
    };
    await page.locator('#importFileInput').setInputFiles({ name: 'copia.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) });
    await expect.poll(() => page.evaluate(() => appData.works.map(w => w.title).join('|'))).toBe('Manhwa importado');
    const d = await page.evaluate(() => ({ persons: appData.persons.map(p => p.name), couples: appData.couples.length, items: appData.collections[0].items }));
    expect(d).toEqual({ persons: ['Autora'], couples: 0, items: ['b1'] });
    await reloadSaved(page);
    expect(await page.evaluate(() => appData.works.length)).toBe(1);
});

test('Estantes: filas por estado y estantes propios; abrir un manhwa desde la balda', async ({ page }) => {
    const errors = await openApp(page);
    await goTo(page, 'shelves');
    await expect(page.locator('.bshelf[data-shelf="reading"] .bshelf-book')).toHaveCount(1);
    await expect(page.locator('.bshelf[data-shelf="done"] .bshelf-book')).toHaveCount(2);
    await expect(page.locator('.bshelf[data-shelf="col1"]')).toContainText('Mi lista');
    await expect(page.locator('.bshelf[data-shelf="col1"] .bshelf-book')).toHaveCount(1);
    await page.locator('.bshelf[data-shelf="reading"] .bshelf-book').first().click();
    await expect(page.locator('#detailPanel')).toContainText("Solo Leveling");
    expect(errors).toEqual([]);
});

test('Lecturas: diario por meses, relecturas y resumen del año', async ({ page }) => {
    const errors = await openApp(page);
    await goTo(page, 'readings');
    await expect(page.locator('.read-group').first()).toContainText('Leyendo ahora');
    await expect(page.locator('.read-row', { hasText: '2ª vez' })).toHaveCount(1);
    await expect(page.locator('#readingsSummary .read-stat').first()).toContainText('lectura');
    // Una lectura terminada con fechas calcula días y ritmo
    await page.evaluate(() => { const w = appData.works.find(x => x.id === 'w4'); w.status = 'terminado'; w.startDate = '2026-01-01'; w.endDate = '2026-01-10'; w.totalChapters = 100; saveData(); navigateTo('readings'); });
    await expect(page.locator('.read-row', { hasText: 'Tomorrow Is Ours' })).toContainText('10 días');
    await expect(page.locator('.read-row', { hasText: 'Tomorrow Is Ours' })).toContainText('10 caps/día');
    expect(errors).toEqual([]);
});
