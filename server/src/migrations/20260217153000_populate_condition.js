/**
 * Миграция для заполнения таблицы condition значениями "Новое" и "Б/У"
 * 
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
	// Проверяем, есть ли уже данные в таблице
	const existingConditions = await knex('condition').select('id', 'name')
	
	// Если таблица пустая, заполняем её
	if (existingConditions.length === 0) {
		await knex('condition').insert([
			{ id: 1, name: 'Новое' },
			{ id: 2, name: 'Б/У' }
		])
		console.log('Таблица condition заполнена: Новое, Б/У')
	} else {
		// Если есть данные, проверяем наличие нужных записей и добавляем недостающие
		const names = existingConditions.map(c => c.name.toLowerCase())
		
		if (!names.includes('новое')) {
			await knex('condition').insert({ name: 'Новое' })
		}
		
		if (!names.includes('б/у') && !names.includes('б у') && !names.includes('б.у.')) {
			await knex('condition').insert({ name: 'Б/У' })
		}
		
		console.log('Таблица condition проверена и обновлена при необходимости')
	}
}

/**
 * Откат миграции - удаляем добавленные записи
 * ВНИМАНИЕ: Удалятся только записи "Новое" и "Б/У"
 * 
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
	await knex('condition').whereIn('name', ['Новое', 'Б/У']).del()
}
