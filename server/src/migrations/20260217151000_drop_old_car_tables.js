/**
 * Миграция для удаления старых таблиц автомобилей
 * Выполняется после создания новых таблиц для строительного маркетплейса
 * 
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
	// Удаляем старые таблицы в правильном порядке (сначала зависимые, потом основные)
	
	// Удаляем таблицы, которые ссылаются на cars
	await knex.schema.dropTableIfExists('cars_photo')
	
	// Удаляем основную таблицу cars
	await knex.schema.dropTableIfExists('cars')
	
	// Удаляем справочные таблицы, которые больше не нужны
	await knex.schema.dropTableIfExists('model') // модели автомобилей
	await knex.schema.dropTableIfExists('brand') // марки автомобилей
	await knex.schema.dropTableIfExists('car_type') // типы автомобилей
	await knex.schema.dropTableIfExists('engine_type') // типы двигателей
	await knex.schema.dropTableIfExists('transmission') // коробки передач
	await knex.schema.dropTableIfExists('drive') // типы привода
	await knex.schema.dropTableIfExists('manufacturer') // производители (старая таблица)
	
	// Таблицы color и condition оставляем, так как они используются в новой структуре
	// Если нужно их удалить, раскомментируйте:
	// await knex.schema.dropTableIfExists('color')
	// await knex.schema.dropTableIfExists('condition')
}

/**
 * Откат миграции - восстанавливаем старые таблицы
 * ВНИМАНИЕ: Данные будут потеряны при откате!
 * 
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
	// Восстанавливаем старые таблицы (без данных)
	// Это нужно только для разработки, в продакшене лучше не использовать
	
	await knex.schema.createTable('manufacturer', table => {
		table.increments('id').primary()
		table.string('name')
	})
	
	await knex.schema.createTable('drive', table => {
		table.increments('id').primary()
		table.string('name')
	})
	
	await knex.schema.createTable('transmission', table => {
		table.increments('id').primary()
		table.string('name')
	})
	
	await knex.schema.createTable('engine_type', table => {
		table.increments('id').primary()
		table.string('name')
	})
	
	await knex.schema.createTable('car_type', table => {
		table.increments('id').primary()
		table.string('type')
	})
	
	await knex.schema.createTable('brand', table => {
		table.increments('id').primary()
		table.string('name')
	})
	
	await knex.schema.createTable('model', table => {
		table.increments('id').primary()
		table.string('name')
		table.integer('brand_id').unsigned().references('id').inTable('brand')
	})
	
	await knex.schema.createTable('cars', table => {
		table.increments('id').primary()
		table.integer('user_id').unsigned().references('id').inTable('users')
		table.integer('car_type_id').unsigned().references('id').inTable('car_type')
		table.integer('color_id').unsigned().references('id').inTable('color')
		table.string('VIN')
		table.string('state_number')
		table.integer('manufacturer_id').unsigned().references('id').inTable('manufacturer')
		table.integer('brand_id').unsigned().references('id').inTable('brand')
		table.integer('model_id').unsigned().references('id').inTable('model')
		table.integer('release_year')
		table.integer('engine_type_id').unsigned().references('id').inTable('engine_type')
		table.integer('drive_id').unsigned().references('id').inTable('drive')
		table.integer('transmission_id').unsigned().references('id').inTable('transmission')
		table.integer('mileage')
		table.integer('condition_id').unsigned().references('id').inTable('condition')
		table.integer('owners_by_PTS')
		table.string('description')
		table.string('adress')
		table.decimal('price', 12, 2)
	})
	
	await knex.schema.createTable('cars_photo', table => {
		table.increments('id').primary()
		table.integer('cars_id').unsigned().references('id').inTable('cars')
		table.string('img')
	})
}
