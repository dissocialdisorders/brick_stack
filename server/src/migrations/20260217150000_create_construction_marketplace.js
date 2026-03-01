/**
 * Миграция для перехода от автомобильного маркетплейса к строительному
 * Создает новые таблицы для материалов и услуг, удаляет старые таблицы автомобилей
 * 
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
	// 1. Создаем новые справочные таблицы для строительного маркетплейса
	
	// Категории материалов (цемент, кирпич, краска и т.д.)
	await knex.schema.createTable('material_categories', table => {
		table.increments('id').primary()
		table.string('name').notNullable()
		table.integer('parent_id').unsigned().references('id').inTable('material_categories').nullable()
		table.timestamps(true, true)
	})

	// Категории услуг (ремонт, отделка, строительство и т.д.)
	await knex.schema.createTable('service_categories', table => {
		table.increments('id').primary()
		table.string('name').notNullable()
		table.integer('parent_id').unsigned().references('id').inTable('service_categories').nullable()
		table.timestamps(true, true)
	})

	// Производители материалов (переименовываем brand в manufacturers)
	await knex.schema.createTable('manufacturers', table => {
		table.increments('id').primary()
		table.string('name').notNullable()
		table.string('country').nullable()
		table.timestamps(true, true)
	})

	// Типы материалов (цемент, кирпич, краска, плитка и т.д.)
	await knex.schema.createTable('material_types', table => {
		table.increments('id').primary()
		table.string('name').notNullable()
		table.integer('category_id').unsigned().references('id').inTable('material_categories').nullable()
		table.timestamps(true, true)
	})

	// Типы услуг (ремонт квартир, отделка, кровельные работы и т.д.)
	await knex.schema.createTable('service_types', table => {
		table.increments('id').primary()
		table.string('name').notNullable()
		table.integer('category_id').unsigned().references('id').inTable('service_categories').nullable()
		table.timestamps(true, true)
	})

	// Единицы измерения (шт, м², м³, кг, т, л и т.д.)
	await knex.schema.createTable('units', table => {
		table.increments('id').primary()
		table.string('name').notNullable() // полное название
		table.string('abbreviation').notNullable() // сокращение (шт, м², м³)
		table.timestamps(true, true)
	})

	// Типы доставки (самовывоз, доставка, курьер и т.д.)
	await knex.schema.createTable('delivery_types', table => {
		table.increments('id').primary()
		table.string('name').notNullable()
		table.timestamps(true, true)
	})

	// Регионы/города (для фильтрации по местоположению)
	await knex.schema.createTable('regions', table => {
		table.increments('id').primary()
		table.string('name').notNullable()
		table.integer('parent_id').unsigned().references('id').inTable('regions').nullable() // для иерархии (страна -> регион -> город)
		table.timestamps(true, true)
	})

	// Тип объявления (материал или услуга)
	await knex.schema.createTable('listing_types', table => {
		table.increments('id').primary()
		table.string('type').notNullable().unique() // 'material' или 'service'
	})

	// 2. Создаем основную таблицу объявлений (listings)
	await knex.schema.createTable('listings', table => {
		table.increments('id').primary()
		table.integer('user_id').unsigned().references('id').inTable('users').notNullable()
		
		// Тип объявления (материал или услуга)
		table.integer('listing_type_id').unsigned().references('id').inTable('listing_types').notNullable()
		
		// Общие поля
		table.string('title').notNullable() // Заголовок объявления
		table.text('description').nullable() // Описание
		table.decimal('price', 12, 2).notNullable() // Цена
		table.string('address').nullable() // Адрес
		table.integer('region_id').unsigned().references('id').inTable('regions').nullable() // Регион
		
		// Поля для материалов
		table.integer('material_category_id').unsigned().references('id').inTable('material_categories').nullable()
		table.integer('material_type_id').unsigned().references('id').inTable('material_types').nullable()
		table.integer('manufacturer_id').unsigned().references('id').inTable('manufacturers').nullable()
		table.decimal('quantity', 10, 2).nullable() // Количество
		table.integer('unit_id').unsigned().references('id').inTable('units').nullable() // Единица измерения
		table.integer('color_id').unsigned().references('id').inTable('color').nullable() // Цвет (если применимо)
		table.integer('condition_id').unsigned().references('id').inTable('condition').nullable() // Состояние (новое/б/у)
		table.integer('delivery_type_id').unsigned().references('id').inTable('delivery_types').nullable() // Тип доставки
		table.integer('warranty_period').nullable() // Гарантийный срок (в месяцах)
		table.string('article').nullable() // Артикул товара
		table.string('certificate').nullable() // Сертификат качества
		table.date('production_date').nullable() // Дата производства
		
		// Поля для услуг
		table.integer('service_category_id').unsigned().references('id').inTable('service_categories').nullable()
		table.integer('service_type_id').unsigned().references('id').inTable('service_types').nullable()
		table.string('service_area').nullable() // Зона обслуживания
		table.string('work_schedule').nullable() // График работы
		table.decimal('price_per_unit', 10, 2).nullable() // Цена за единицу (м², час и т.д.)
		table.integer('experience_years').nullable() // Опыт работы (в годах)
		
		table.timestamps(true, true) // created_at, updated_at
		table.index(['listing_type_id'])
		table.index(['user_id'])
		table.index(['region_id'])
		table.index(['material_category_id'])
		table.index(['service_category_id'])
	})

	// 3. Таблица фотографий объявлений
	await knex.schema.createTable('listings_photo', table => {
		table.increments('id').primary()
		table.integer('listing_id').unsigned().references('id').inTable('listings').onDelete('CASCADE')
		table.string('img').notNullable()
		table.timestamps(true, true)
	})

	// 4. Удаляем старые таблицы favorites и view_history (если они существуют)
	// Они будут пересозданы ниже с новыми полями
	await knex.schema.dropTableIfExists('view_history')
	await knex.schema.dropTableIfExists('favorites')
	
	// 5. Обновляем таблицу favorites - меняем car_id на listing_id
	await knex.schema.createTable('favorites', table => {
		table.increments('id').primary()
		table.integer('user_id').unsigned().references('id').inTable('users').notNullable()
		table.integer('listing_id').unsigned().references('id').inTable('listings').onDelete('CASCADE').notNullable()
		table.timestamps(true, true)
		table.unique(['user_id', 'listing_id']) // Один пользователь может добавить объявление в избранное только один раз
	})

	// 6. Обновляем таблицу view_history - меняем car_id на listing_id
	await knex.schema.createTable('view_history', table => {
		table.increments('id').primary()
		table.integer('user_id').unsigned().references('id').inTable('users').notNullable()
		table.integer('listing_id').unsigned().references('id').inTable('listings').onDelete('CASCADE').notNullable()
		table.timestamp('viewed_at').defaultTo(knex.fn.now())
		table.unique(['user_id', 'listing_id']) // Одна запись на пользователя и объявление
	})

	// 7. Заполняем справочные данные
	await knex('listing_types').insert([
		{ type: 'material' },
		{ type: 'service' }
	])

	// Базовые единицы измерения
	await knex('units').insert([
		{ name: 'Штука', abbreviation: 'шт' },
		{ name: 'Квадратный метр', abbreviation: 'м²' },
		{ name: 'Кубический метр', abbreviation: 'м³' },
		{ name: 'Килограмм', abbreviation: 'кг' },
		{ name: 'Тонна', abbreviation: 'т' },
		{ name: 'Литр', abbreviation: 'л' },
		{ name: 'Метр', abbreviation: 'м' },
		{ name: 'Погонный метр', abbreviation: 'п.м' },
		{ name: 'Час', abbreviation: 'ч' },
		{ name: 'Упаковка', abbreviation: 'уп' }
	])

	// Типы доставки
	await knex('delivery_types').insert([
		{ name: 'Самовывоз' },
		{ name: 'Доставка' },
		{ name: 'Курьерская доставка' },
		{ name: 'Транспортная компания' }
	])

	// Базовые категории материалов
	await knex('material_categories').insert([
		{ name: 'Цемент и бетон', parent_id: null },
		{ name: 'Кирпич и блоки', parent_id: null },
		{ name: 'Краски и лаки', parent_id: null },
		{ name: 'Плитка и керамика', parent_id: null },
		{ name: 'Кровельные материалы', parent_id: null },
		{ name: 'Изоляционные материалы', parent_id: null },
		{ name: 'Металлопрокат', parent_id: null },
		{ name: 'Древесина и пиломатериалы', parent_id: null },
		{ name: 'Сантехника', parent_id: null },
		{ name: 'Электрика', parent_id: null }
	])

	// Базовые категории услуг
	await knex('service_categories').insert([
		{ name: 'Ремонт квартир', parent_id: null },
		{ name: 'Отделочные работы', parent_id: null },
		{ name: 'Строительство', parent_id: null },
		{ name: 'Кровельные работы', parent_id: null },
		{ name: 'Сантехнические работы', parent_id: null },
		{ name: 'Электромонтажные работы', parent_id: null },
		{ name: 'Дизайн интерьера', parent_id: null },
		{ name: 'Ландшафтный дизайн', parent_id: null }
	])
}

/**
 * Откат миграции - восстанавливаем старую структуру
 * 
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
	// Удаляем новые таблицы в обратном порядке
	await knex.schema.dropTableIfExists('view_history')
	await knex.schema.dropTableIfExists('favorites')
	await knex.schema.dropTableIfExists('listings_photo')
	await knex.schema.dropTableIfExists('listings')
	await knex.schema.dropTableIfExists('listing_types')
	await knex.schema.dropTableIfExists('regions')
	await knex.schema.dropTableIfExists('delivery_types')
	await knex.schema.dropTableIfExists('units')
	await knex.schema.dropTableIfExists('service_types')
	await knex.schema.dropTableIfExists('material_types')
	await knex.schema.dropTableIfExists('manufacturers')
	await knex.schema.dropTableIfExists('service_categories')
	await knex.schema.dropTableIfExists('material_categories')
	
	// Восстанавливаем старые таблицы (если нужно)
	// Здесь можно добавить код для восстановления старых таблиц cars, если требуется
}
