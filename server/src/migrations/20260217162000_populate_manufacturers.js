/**
 * Миграция для заполнения таблицы manufacturers
 * Список производителей строительных материалов и техники
 * 
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
	// Производители цемента и бетона
	const cementManufacturers = [
		{ name: 'Евроцемент груп', country: 'Россия' },
		{ name: 'ЛафаржХолсим', country: 'Франция' },
		{ name: 'ХайдельбергЦемент', country: 'Германия' },
		{ name: 'Цемент', country: 'Россия' },
		{ name: 'Себряковцемент', country: 'Россия' },
		{ name: 'Мордовцемент', country: 'Россия' },
		{ name: 'Новоросцемент', country: 'Россия' },
		{ name: 'Цементный завод "Пикалёво"', country: 'Россия' },
	]

	// Производители кирпича и блоков
	const brickManufacturers = [
		{ name: 'Гжельский кирпичный завод', country: 'Россия' },
		{ name: 'Керам Керамика', country: 'Россия' },
		{ name: 'ЛСР', country: 'Россия' },
		{ name: 'Победа ЛСР', country: 'Россия' },
		{ name: 'Кирпич Керма', country: 'Россия' },
		{ name: 'Браер', country: 'Германия' },
		{ name: 'Wienerberger', country: 'Австрия' },
		{ name: 'Porotherm', country: 'Австрия' },
		{ name: 'Газосиликат', country: 'Россия' },
		{ name: 'Ytong', country: 'Германия' },
		{ name: 'Bonolit', country: 'Россия' },
		{ name: 'Aeroc', country: 'Беларусь' },
	]

	// Производители краски и лакокрасочных материалов
	const paintManufacturers = [
		{ name: 'Текс', country: 'Россия' },
		{ name: 'Dulux', country: 'Великобритания' },
		{ name: 'Tikkurila', country: 'Финляндия' },
		{ name: 'Caparol', country: 'Германия' },
		{ name: 'Sikkens', country: 'Нидерланды' },
		{ name: 'Beckers', country: 'Швеция' },
		{ name: 'Alpina', country: 'Германия' },
		{ name: 'Оливеста', country: 'Россия' },
		{ name: 'Ярославские краски', country: 'Россия' },
		{ name: 'Лакра', country: 'Россия' },
		{ name: 'Dufa', country: 'Германия' },
		{ name: 'Marshall', country: 'Турция' },
		{ name: 'Parade', country: 'Россия' },
		{ name: 'Dali', country: 'Россия' },
	]

	// Производители плитки и керамики
	const tileManufacturers = [
		{ name: 'Kerama Marazzi', country: 'Россия' },
		{ name: 'Estima', country: 'Россия' },
		{ name: 'Shakhty', country: 'Россия' },
		{ name: 'Cersanit', country: 'Польша' },
		{ name: 'Paradyz', country: 'Польша' },
		{ name: 'Villeroy & Boch', country: 'Германия' },
		{ name: 'Porcelanosa', country: 'Испания' },
		{ name: 'Roca', country: 'Испания' },
		{ name: 'Atlas Concorde', country: 'Италия' },
		{ name: 'Iris Ceramica', country: 'Италия' },
		{ name: 'Emilceramica', country: 'Италия' },
		{ name: 'Novabell', country: 'Россия' },
		{ name: 'Керамин', country: 'Беларусь' },
	]

	// Производители инструментов
	const toolManufacturers = [
		{ name: 'Bosch', country: 'Германия' },
		{ name: 'Makita', country: 'Япония' },
		{ name: 'DeWalt', country: 'США' },
		{ name: 'Metabo', country: 'Германия' },
		{ name: 'Hilti', country: 'Лихтенштейн' },
		{ name: 'Milwaukee', country: 'США' },
		{ name: 'Festool', country: 'Германия' },
		{ name: 'AEG', country: 'Германия' },
		{ name: 'Hitachi', country: 'Япония' },
		{ name: 'Black+Decker', country: 'США' },
		{ name: 'Einhell', country: 'Германия' },
		{ name: 'Интерскол', country: 'Россия' },
		{ name: 'Зубр', country: 'Россия' },
		{ name: 'Калибр', country: 'Россия' },
		{ name: 'Энкор', country: 'Россия' },
		{ name: 'Sturm', country: 'Китай' },
		{ name: 'Dremel', country: 'США' },
	]

	// Производители строительной техники
	const equipmentManufacturers = [
		{ name: 'Caterpillar', country: 'США' },
		{ name: 'Komatsu', country: 'Япония' },
		{ name: 'Volvo CE', country: 'Швеция' },
		{ name: 'JCB', country: 'Великобритания' },
		{ name: 'Liebherr', country: 'Германия' },
		{ name: 'Hitachi Construction', country: 'Япония' },
		{ name: 'Case', country: 'США' },
		{ name: 'New Holland', country: 'Италия' },
		{ name: 'Белаз', country: 'Беларусь' },
		{ name: 'ЧТЗ', country: 'Россия' },
		{ name: 'Амкодор', country: 'Беларусь' },
	]

	// Производители утеплителей и изоляции
	const insulationManufacturers = [
		{ name: 'Rockwool', country: 'Дания' },
		{ name: 'Ursa', country: 'Испания' },
		{ name: 'Isover', country: 'Франция' },
		{ name: 'Knauf Insulation', country: 'Германия' },
		{ name: 'Технониколь', country: 'Россия' },
		{ name: 'Пеноплэкс', country: 'Россия' },
		{ name: 'Экстрол', country: 'Россия' },
		{ name: 'Пеноплекс', country: 'Россия' },
		{ name: 'Styrofoam', country: 'США' },
		{ name: 'Базалит', country: 'Россия' },
	]

	// Производители кровельных материалов
	const roofingManufacturers = [
		{ name: 'Технониколь', country: 'Россия' },
		{ name: 'Ruflex', country: 'Россия' },
		{ name: 'Icopal', country: 'Дания' },
		{ name: 'Tegola', country: 'Италия' },
		{ name: 'Metrotile', country: 'Бельгия' },
		{ name: 'Grand Line', country: 'Россия' },
		{ name: 'Ruukki', country: 'Финляндия' },
		{ name: 'Металл Профиль', country: 'Россия' },
	]

	// Производители металлопроката
	const metalManufacturers = [
		{ name: 'Северсталь', country: 'Россия' },
		{ name: 'НЛМК', country: 'Россия' },
		{ name: 'ММК', country: 'Россия' },
		{ name: 'Евраз', country: 'Россия' },
		{ name: 'АрселорМиттал', country: 'Люксембург' },
		{ name: 'ТМК', country: 'Россия' },
	]

	// Производители сантехники
	const plumbingManufacturers = [
		{ name: 'Grohe', country: 'Германия' },
		{ name: 'Hansgrohe', country: 'Германия' },
		{ name: 'Roca', country: 'Испания' },
		{ name: 'Villeroy & Boch', country: 'Германия' },
		{ name: 'Duravit', country: 'Германия' },
		{ name: 'Geberit', country: 'Швейцария' },
		{ name: 'Viega', country: 'Германия' },
		{ name: 'Santek', country: 'Россия' },
		{ name: 'Акватон', country: 'Россия' },
		{ name: 'Iddis', country: 'Россия' },
	]

	// Производители окон и дверей
	const windowManufacturers = [
		{ name: 'Rehau', country: 'Германия' },
		{ name: 'KBE', country: 'Германия' },
		{ name: 'Veka', country: 'Германия' },
		{ name: 'Proplex', country: 'Россия' },
		{ name: 'VEKA Rus', country: 'Россия' },
		{ name: 'Rehau Rus', country: 'Россия' },
		{ name: 'Deceuninck', country: 'Бельгия' },
		{ name: 'Salamander', country: 'Германия' },
		{ name: 'Kaleva', country: 'Россия' },
		{ name: 'Окна Роста', country: 'Россия' },
	]

	// Производители гипсокартона и сухих смесей
	const drywallManufacturers = [
		{ name: 'Knauf', country: 'Германия' },
		{ name: 'Gyproc', country: 'Франция' },
		{ name: 'Волма', country: 'Россия' },
		{ name: 'Магма', country: 'Россия' },
		{ name: 'Старатели', country: 'Россия' },
		{ name: 'Ceresit', country: 'Германия' },
		{ name: 'Unis', country: 'Россия' },
		{ name: 'Боларс', country: 'Россия' },
		{ name: 'Основит', country: 'Россия' },
	]

	// Производители напольных покрытий
	const flooringManufacturers = [
		{ name: 'Tarkett', country: 'Франция' },
		{ name: 'Pergo', country: 'Швеция' },
		{ name: 'Quick-Step', country: 'Бельгия' },
		{ name: 'Kronotex', country: 'Германия' },
		{ name: 'Egger', country: 'Австрия' },
		{ name: 'Kronospan', country: 'Австрия' },
		{ name: 'Балтекс', country: 'Россия' },
		{ name: 'Кроностар', country: 'Россия' },
		{ name: 'Forbo', country: 'Швейцария' },
		{ name: 'Gerflor', country: 'Франция' },
	]

	// Объединяем все производители
	const allManufacturers = [
		...cementManufacturers,
		...brickManufacturers,
		...paintManufacturers,
		...tileManufacturers,
		...toolManufacturers,
		...equipmentManufacturers,
		...insulationManufacturers,
		...roofingManufacturers,
		...metalManufacturers,
		...plumbingManufacturers,
		...windowManufacturers,
		...drywallManufacturers,
		...flooringManufacturers,
	]

	// Вставляем данные в таблицу
	await knex('manufacturers').insert(allManufacturers)
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
	// Удаляем все добавленные производители
	// Внимание: это удалит ВСЕ записи из таблицы manufacturers
	await knex('manufacturers').del()
}
