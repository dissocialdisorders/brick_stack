/**
 * Миграция для заполнения таблицы типов материалов
 * 
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
	// Получаем ID категорий
	const categories = await knex('material_categories').select('id', 'name')
	const categoryMap = {}
	categories.forEach(cat => {
		categoryMap[cat.name] = cat.id
	})

	const materialTypes = [
		// Цемент и бетон (ID: 1)
		{ name: 'Портландцемент М400', category_id: categoryMap['Цемент и бетон'] },
		{ name: 'Портландцемент М500', category_id: categoryMap['Цемент и бетон'] },
		{ name: 'Бетон М200', category_id: categoryMap['Цемент и бетон'] },
		{ name: 'Бетон М300', category_id: categoryMap['Цемент и бетон'] },
		{ name: 'Бетон М400', category_id: categoryMap['Цемент и бетон'] },
		{ name: 'Готовый бетон', category_id: categoryMap['Цемент и бетон'] },
		{ name: 'Сухая смесь', category_id: categoryMap['Цемент и бетон'] },
		{ name: 'Пескобетон', category_id: categoryMap['Цемент и бетон'] },
		{ name: 'Кладочный раствор', category_id: categoryMap['Цемент и бетон'] },

		// Кирпич и блоки (ID: 2)
		{ name: 'Кирпич красный полнотелый', category_id: categoryMap['Кирпич и блоки'] },
		{ name: 'Кирпич красный пустотелый', category_id: categoryMap['Кирпич и блоки'] },
		{ name: 'Кирпич белый силикатный', category_id: categoryMap['Кирпич и блоки'] },
		{ name: 'Кирпич облицовочный', category_id: categoryMap['Кирпич и блоки'] },
		{ name: 'Газобетонный блок', category_id: categoryMap['Кирпич и блоки'] },
		{ name: 'Пенобетонный блок', category_id: categoryMap['Кирпич и блоки'] },
		{ name: 'Керамзитобетонный блок', category_id: categoryMap['Кирпич и блоки'] },
		{ name: 'Шлакоблок', category_id: categoryMap['Кирпич и блоки'] },
		{ name: 'Пазогребневый блок', category_id: categoryMap['Кирпич и блоки'] },

		// Краски и лаки (ID: 3)
		{ name: 'Акриловая краска', category_id: categoryMap['Краски и лаки'] },
		{ name: 'Водоэмульсионная краска', category_id: categoryMap['Краски и лаки'] },
		{ name: 'Масляная краска', category_id: categoryMap['Краски и лаки'] },
		{ name: 'Эмаль', category_id: categoryMap['Краски и лаки'] },
		{ name: 'Лак для дерева', category_id: categoryMap['Краски и лаки'] },
		{ name: 'Лак для металла', category_id: categoryMap['Краски и лаки'] },
		{ name: 'Грунтовка', category_id: categoryMap['Краски и лаки'] },
		{ name: 'Антисептик', category_id: categoryMap['Краски и лаки'] },
		{ name: 'Олифа', category_id: categoryMap['Краски и лаки'] },
		{ name: 'Морилка', category_id: categoryMap['Краски и лаки'] },

		// Плитка и керамика (ID: 4)
		{ name: 'Плитка керамическая', category_id: categoryMap['Плитка и керамика'] },
		{ name: 'Плитка керамогранит', category_id: categoryMap['Плитка и керамика'] },
		{ name: 'Плитка для ванной', category_id: categoryMap['Плитка и керамика'] },
		{ name: 'Плитка для кухни', category_id: categoryMap['Плитка и керамика'] },
		{ name: 'Плитка для пола', category_id: categoryMap['Плитка и керамика'] },
		{ name: 'Плитка для фасада', category_id: categoryMap['Плитка и керамика'] },
		{ name: 'Мозаика', category_id: categoryMap['Плитка и керамика'] },
		{ name: 'Бордюр', category_id: categoryMap['Плитка и керамика'] },

		// Кровельные материалы (ID: 5)
		{ name: 'Металлочерепица', category_id: categoryMap['Кровельные материалы'] },
		{ name: 'Профнастил', category_id: categoryMap['Кровельные материалы'] },
		{ name: 'Ондулин', category_id: categoryMap['Кровельные материалы'] },
		{ name: 'Шифер', category_id: categoryMap['Кровельные материалы'] },
		{ name: 'Мягкая кровля', category_id: categoryMap['Кровельные материалы'] },
		{ name: 'Битумная черепица', category_id: categoryMap['Кровельные материалы'] },
		{ name: 'Рубероид', category_id: categoryMap['Кровельные материалы'] },
		{ name: 'Гидроизоляция', category_id: categoryMap['Кровельные материалы'] },

		// Изоляционные материалы (ID: 6)
		{ name: 'Минеральная вата', category_id: categoryMap['Изоляционные материалы'] },
		{ name: 'Пенопласт', category_id: categoryMap['Изоляционные материалы'] },
		{ name: 'Экструдированный пенополистирол', category_id: categoryMap['Изоляционные материалы'] },
		{ name: 'Пенополиуретан', category_id: categoryMap['Изоляционные материалы'] },
		{ name: 'Пенофол', category_id: categoryMap['Изоляционные материалы'] },
		{ name: 'Базальтовая вата', category_id: categoryMap['Изоляционные материалы'] },
		{ name: 'Стекловата', category_id: categoryMap['Изоляционные материалы'] },

		// Металлопрокат (ID: 7)
		{ name: 'Арматура', category_id: categoryMap['Металлопрокат'] },
		{ name: 'Уголок', category_id: categoryMap['Металлопрокат'] },
		{ name: 'Швеллер', category_id: categoryMap['Металлопрокат'] },
		{ name: 'Балка', category_id: categoryMap['Металлопрокат'] },
		{ name: 'Труба стальная', category_id: categoryMap['Металлопрокат'] },
		{ name: 'Лист стальной', category_id: categoryMap['Металлопрокат'] },
		{ name: 'Проволока', category_id: categoryMap['Металлопрокат'] },

		// Древесина и пиломатериалы (ID: 8)
		{ name: 'Доска обрезная', category_id: categoryMap['Древесина и пиломатериалы'] },
		{ name: 'Доска необрезная', category_id: categoryMap['Древесина и пиломатериалы'] },
		{ name: 'Брус', category_id: categoryMap['Древесина и пиломатериалы'] },
		{ name: 'Блок-хаус', category_id: categoryMap['Древесина и пиломатериалы'] },
		{ name: 'Вагонка', category_id: categoryMap['Древесина и пиломатериалы'] },
		{ name: 'Имитация бруса', category_id: categoryMap['Древесина и пиломатериалы'] },
		{ name: 'Фанера', category_id: categoryMap['Древесина и пиломатериалы'] },
		{ name: 'ОСП', category_id: categoryMap['Древесина и пиломатериалы'] },
		{ name: 'ДСП', category_id: categoryMap['Древесина и пиломатериалы'] },
		{ name: 'МДФ', category_id: categoryMap['Древесина и пиломатериалы'] },

		// Сантехника (ID: 9)
		{ name: 'Раковина', category_id: categoryMap['Сантехника'] },
		{ name: 'Унитаз', category_id: categoryMap['Сантехника'] },
		{ name: 'Ванна', category_id: categoryMap['Сантехника'] },
		{ name: 'Душевая кабина', category_id: categoryMap['Сантехника'] },
		{ name: 'Смеситель', category_id: categoryMap['Сантехника'] },
		{ name: 'Труба ПВХ', category_id: categoryMap['Сантехника'] },
		{ name: 'Труба полипропиленовая', category_id: categoryMap['Сантехника'] },
		{ name: 'Фитинг', category_id: categoryMap['Сантехника'] },

		// Электрика (ID: 10)
		{ name: 'Кабель', category_id: categoryMap['Электрика'] },
		{ name: 'Провод', category_id: categoryMap['Электрика'] },
		{ name: 'Розетка', category_id: categoryMap['Электрика'] },
		{ name: 'Выключатель', category_id: categoryMap['Электрика'] },
		{ name: 'Автомат', category_id: categoryMap['Электрика'] },
		{ name: 'Светильник', category_id: categoryMap['Электрика'] },
		{ name: 'Люстра', category_id: categoryMap['Электрика'] },
	]

	await knex('material_types').insert(materialTypes)
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
	await knex('material_types').del()
}
