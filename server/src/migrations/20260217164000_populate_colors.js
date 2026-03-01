/**
 * Миграция для заполнения таблицы цветов
 * 
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
	const colors = [
		{ name: 'Белый' },
		{ name: 'Черный' },
		{ name: 'Серый' },
		{ name: 'Красный' },
		{ name: 'Синий' },
		{ name: 'Зеленый' },
		{ name: 'Желтый' },
		{ name: 'Оранжевый' },
		{ name: 'Коричневый' },
		{ name: 'Бежевый' },
		{ name: 'Розовый' },
		{ name: 'Фиолетовый' },
		{ name: 'Голубой' },
		{ name: 'Темно-синий' },
		{ name: 'Темно-зеленый' },
		{ name: 'Светло-серый' },
		{ name: 'Темно-серый' },
		{ name: 'Кремовый' },
		{ name: 'Золотой' },
		{ name: 'Серебряный' },
		{ name: 'Медный' },
		{ name: 'Бронзовый' },
		{ name: 'Натуральный' },
		{ name: 'Прозрачный' },
	]

	await knex('color').insert(colors)
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
	await knex('color').del()
}
