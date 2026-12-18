'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { profileData } = require('../../profilekit.js');

const backup = {
    works: [
        { id: 'a', type: 'manhwa', title: 'Manhwa' }, { id: 'b', type: 'series', title: 'Serie' },
        { id: 'c', type: 'anime', title: 'Anime' }, { id: 'd', type: 'manhwa', title: 'Otro', personIds: ['p3'] }
    ],
    persons: [{ id: 'p1', type: 'author' }, { id: 'p2', type: 'actor' }, { id: 'p3', type: 'actor' }],
    couples: [{ id: 'k1' }],
    collections: [{ id: 'col', name: 'Mezcla', items: ['a', 'b', 'c'] }],
    notes: [{ id: 'n1', workId: 'a' }, { id: 'n2', workId: 'b' }, { id: 'n3' }],
    trash: { works: [{ id: 'e', type: 'manhwa', trashedAt: 1 }] }
};
test('profileData deja solo manhwas, autores y lo que depende de ellos', () => {
    const { data, dropped } = profileData(backup);
    assert.deepEqual(data.works.map(w => w.id).sort(), ['a', 'd', 'e']);
    assert.equal(dropped, 2);
    assert.deepEqual(data.persons.map(p => p.id).sort(), ['p1', 'p3']); // el actor sin manhwa se va; el vinculado se queda
    assert.deepEqual(data.couples, []);
    assert.deepEqual(data.collections[0].items, ['a']);
    assert.deepEqual(data.notes.map(n => n.id).sort(), ['n1', 'n3']);
});
test('profileData aguanta datos vacíos o raros', () => {
    assert.deepEqual(profileData(null).data.works, []);
    assert.deepEqual(profileData({}).data.persons, []);
});
