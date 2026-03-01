import knex from 'knex'
import knexConfig from '../knexfile'

const db = knex(knexConfig.development)

interface ListingData {
	user_id: number
	listing_type_id: number
	title: string
	description?: string
	price: number
	address?: string
	region_id?: number
	
	// Поля для материалов
	material_category_id?: number
	material_type_id?: number
	manufacturer_id?: number
	quantity?: number
	unit_id?: number
	color_id?: number
	condition_id?: number
	delivery_type_id?: number
	warranty_period?: number
	article?: string
	certificate?: string
	production_date?: string
	
	// Поля для услуг
	service_category_id?: number
	service_type_id?: number
	service_area?: string
	work_schedule?: string
	price_per_unit?: number
	experience_years?: number
}

export const createListing = async (listingData: ListingData) => {
	const [listing] = await db('listings').insert(listingData).returning('*')
	return listing
}

export const addListingPhotos = async (listingId: number, photos: string[]) => {
	const photoData = photos.map(photo => ({ listing_id: listingId, img: photo }))
	await db('listings_photo').insert(photoData)
}

export const getAllListings = async (
	filters: any,
	limit: number,
	offset: number
) => {
	try {
		const query = db('listings as l')
			.select(
				'l.id',
				'l.title',
				'l.description',
				'l.price',
				'l.address',
				'l.created_at',
				'l.updated_at',
				'l.user_id',
				'l.listing_type_id',
				
				// Справочные данные
				'listing_types.type as listing_type',
				'regions.name as region',
				'users.name as user_name',
				'users.surname as user_surname',
				'users.phone as user_phone',
				
				// Поля для материалов
				'l.material_category_id',
				'l.material_type_id',
				'l.manufacturer_id',
				'l.quantity',
				'l.unit_id',
				'l.color_id',
				'l.condition_id',
				'l.delivery_type_id',
				'l.warranty_period',
				'l.article',
				'l.certificate',
				'l.production_date',
				'material_categories.name as material_category',
				'material_types.name as material_type',
				'manufacturers.name as manufacturer',
				'units.name as unit_name',
				'units.abbreviation as unit_abbreviation',
				'color.name as color',
				'condition.name as condition',
				'delivery_types.name as delivery_type',
				
				// Поля для услуг
				'l.service_category_id',
				'l.service_type_id',
				'l.service_area',
				'l.work_schedule',
				'l.price_per_unit',
				'l.experience_years',
				'service_categories.name as service_category',
				'service_types.name as service_type'
			)
			.leftJoin('listing_types', 'l.listing_type_id', 'listing_types.id')
			.leftJoin('users', 'l.user_id', 'users.id')
			.leftJoin('regions', 'l.region_id', 'regions.id')
			.leftJoin('material_categories', 'l.material_category_id', 'material_categories.id')
			.leftJoin('material_types', 'l.material_type_id', 'material_types.id')
			.leftJoin('manufacturers', 'l.manufacturer_id', 'manufacturers.id')
			.leftJoin('units', 'l.unit_id', 'units.id')
			.leftJoin('color', 'l.color_id', 'color.id')
			.leftJoin('condition', 'l.condition_id', 'condition.id')
			.leftJoin('delivery_types', 'l.delivery_type_id', 'delivery_types.id')
			.leftJoin('service_categories', 'l.service_category_id', 'service_categories.id')
			.leftJoin('service_types', 'l.service_type_id', 'service_types.id')
			.limit(limit)
			.offset(offset)

		// Фильтры по типу объявления
		if (filters.listing_type) {
			if (filters.listing_type === 'material') {
				query.where('l.listing_type_id', 1)
			} else if (filters.listing_type === 'service') {
				query.where('l.listing_type_id', 2)
			}
		}

		// Фильтры для материалов
		if (filters.material_category_id) {
			query.where('l.material_category_id', '=', Number(filters.material_category_id))
		}
		if (filters.material_type_id) {
			query.where('l.material_type_id', '=', Number(filters.material_type_id))
		}
		if (filters.manufacturer_id) {
			query.where('l.manufacturer_id', '=', Number(filters.manufacturer_id))
		}
		if (filters.unit_id) {
			query.where('l.unit_id', '=', Number(filters.unit_id))
		}
		if (filters.condition_id) {
			query.where('l.condition_id', '=', Number(filters.condition_id))
		}
		if (filters.delivery_type_id) {
			query.where('l.delivery_type_id', '=', Number(filters.delivery_type_id))
		}
		if (filters.color_id) {
			query.where('l.color_id', '=', Number(filters.color_id))
		}
		if (filters.quantity_from) {
			query.where('l.quantity', '>=', Number(filters.quantity_from))
		}
		if (filters.quantity_to) {
			query.where('l.quantity', '<=', Number(filters.quantity_to))
		}
		if (filters.warranty_period) {
			query.where('l.warranty_period', '>=', Number(filters.warranty_period))
		}

		// Фильтры для услуг
		if (filters.service_category_id) {
			query.where('l.service_category_id', '=', Number(filters.service_category_id))
		}
		if (filters.service_type_id) {
			query.where('l.service_type_id', '=', Number(filters.service_type_id))
		}
		if (filters.experience_years) {
			query.where('l.experience_years', '>=', Number(filters.experience_years))
		}
		if (filters.price_per_unit_from) {
			query.where('l.price_per_unit', '>=', Number(filters.price_per_unit_from))
		}
		if (filters.price_per_unit_to) {
			query.where('l.price_per_unit', '<=', Number(filters.price_per_unit_to))
		}

		// Общие фильтры
		if (filters.region_id) {
			query.where('l.region_id', '=', Number(filters.region_id))
		}
		if (filters.price_from) {
			query.where('l.price', '>=', Number(filters.price_from))
		}
		if (filters.price_to) {
			query.where('l.price', '<=', Number(filters.price_to))
		}
		if (filters.user_id) {
			query.where('l.user_id', '=', Number(filters.user_id))
		}

		// Текстовый поиск
		if (filters.search) {
			query.where(builder => {
				builder
					.where('l.title', 'ilike', `%${filters.search}%`)
					.orWhere('l.description', 'ilike', `%${filters.search}%`)
					.orWhere('l.address', 'ilike', `%${filters.search}%`)
					.orWhere('manufacturers.name', 'ilike', `%${filters.search}%`)
					.orWhere('material_categories.name', 'ilike', `%${filters.search}%`)
					.orWhere('service_categories.name', 'ilike', `%${filters.search}%`)
			})
		}

		// Сортировка
		if (filters.sort) {
			switch (filters.sort) {
				case 'price_asc':
					query.orderBy('l.price', 'asc')
					break
				case 'price_desc':
					query.orderBy('l.price', 'desc')
					break
				case 'created_at_desc':
					query.orderBy('l.created_at', 'desc')
					break
				case 'created_at_asc':
					query.orderBy('l.created_at', 'asc')
					break
				default:
					query.orderBy('l.created_at', 'desc')
			}
		} else {
			query.orderBy('l.created_at', 'desc')
		}

		const listings = await query

		// Получаем фотографии для каждого объявления
		for (const listing of listings) {
			const photos = await db('listings_photo')
				.select('img')
				.where('listing_id', listing.id)
			listing.photos = photos.map(photo => photo.img)
		}

		return listings
	} catch (error) {
		console.error('Ошибка при получении объявлений:', error)
		throw error
	}
}

export const countAllListings = async (filters: any) => {
	try {
		const query = db('listings as l')
			.leftJoin('manufacturers', 'l.manufacturer_id', 'manufacturers.id')
			.leftJoin('material_categories', 'l.material_category_id', 'material_categories.id')
			.leftJoin('service_categories', 'l.service_category_id', 'service_categories.id')

		// Применение тех же фильтров, что и в getAllListings
		if (filters.listing_type) {
			if (filters.listing_type === 'material') {
				query.where('l.listing_type_id', 1)
			} else if (filters.listing_type === 'service') {
				query.where('l.listing_type_id', 2)
			}
		}
		if (filters.material_category_id) {
			query.where('l.material_category_id', '=', Number(filters.material_category_id))
		}
		if (filters.material_type_id) {
			query.where('l.material_type_id', '=', Number(filters.material_type_id))
		}
		if (filters.manufacturer_id) {
			query.where('l.manufacturer_id', '=', Number(filters.manufacturer_id))
		}
		if (filters.service_category_id) {
			query.where('l.service_category_id', '=', Number(filters.service_category_id))
		}
		if (filters.service_type_id) {
			query.where('l.service_type_id', '=', Number(filters.service_type_id))
		}
		if (filters.region_id) {
			query.where('l.region_id', '=', Number(filters.region_id))
		}
		if (filters.price_from) {
			query.where('l.price', '>=', Number(filters.price_from))
		}
		if (filters.price_to) {
			query.where('l.price', '<=', Number(filters.price_to))
		}
		if (filters.user_id) {
			query.where('l.user_id', '=', Number(filters.user_id))
		}
		if (filters.search) {
			query.where(builder => {
				builder
					.where('l.title', 'ilike', `%${filters.search}%`)
					.orWhere('l.description', 'ilike', `%${filters.search}%`)
					.orWhere('manufacturers.name', 'ilike', `%${filters.search}%`)
					.orWhere('material_categories.name', 'ilike', `%${filters.search}%`)
					.orWhere('service_categories.name', 'ilike', `%${filters.search}%`)
			})
		}

		const result = await query.count({ total: '*' }).first()
		return result ? result.total : 0
	} catch (error) {
		console.error('Ошибка при подсчете объявлений:', error)
		throw error
	}
}

export const getListingById = async (id: number) => {
	try {
		const listing = await db('listings as l')
			.select(
				'l.id',
				'l.title',
				'l.description',
				'l.price',
				'l.address',
				'l.created_at',
				'l.updated_at',
				'l.user_id',
				'l.listing_type_id',
				
				// Справочные данные
				'listing_types.type as listing_type',
				'regions.name as region',
				'regions.id as region_id',
				'users.name as user_name',
				'users.surname as user_surname',
				'users.phone as user_phone',
				
				// Поля для материалов с ID
				'l.material_category_id',
				'l.material_type_id',
				'l.manufacturer_id',
				'l.quantity',
				'l.unit_id',
				'l.color_id',
				'l.condition_id',
				'l.delivery_type_id',
				'l.warranty_period',
				'l.article',
				'l.certificate',
				'l.production_date',
				'material_categories.name as material_category',
				'material_types.name as material_type',
				'manufacturers.name as manufacturer',
				'units.name as unit_name',
				'units.abbreviation as unit_abbreviation',
				'color.name as color',
				'condition.name as condition',
				'delivery_types.name as delivery_type',
				
				// Поля для услуг с ID
				'l.service_category_id',
				'l.service_type_id',
				'l.service_area',
				'l.work_schedule',
				'l.price_per_unit',
				'l.experience_years',
				'service_categories.name as service_category',
				'service_types.name as service_type'
			)
			.leftJoin('listing_types', 'l.listing_type_id', 'listing_types.id')
			.leftJoin('users', 'l.user_id', 'users.id')
			.leftJoin('regions', 'l.region_id', 'regions.id')
			.leftJoin('material_categories', 'l.material_category_id', 'material_categories.id')
			.leftJoin('material_types', 'l.material_type_id', 'material_types.id')
			.leftJoin('manufacturers', 'l.manufacturer_id', 'manufacturers.id')
			.leftJoin('units', 'l.unit_id', 'units.id')
			.leftJoin('color', 'l.color_id', 'color.id')
			.leftJoin('condition', 'l.condition_id', 'condition.id')
			.leftJoin('delivery_types', 'l.delivery_type_id', 'delivery_types.id')
			.leftJoin('service_categories', 'l.service_category_id', 'service_categories.id')
			.leftJoin('service_types', 'l.service_type_id', 'service_types.id')
			.where('l.id', id)
			.first()

		if (listing) {
			const photos = await db('listings_photo')
				.select('img')
				.where('listing_id', listing.id)
			listing.photos = photos.map(photo => photo.img)
		}

		return listing
	} catch (error) {
		console.error('Ошибка при получении объявления:', error)
		throw error
	}
}

export const getListingByIdWithIds = async (id: number) => {
	// Для редактирования - возвращает только ID справочных значений
	const listing = await db('listings')
		.select(
			'listings.id',
			'listings.user_id', // Добавлено для проверки прав доступа
			'listings.title',
			'listings.description',
			'listings.price',
			'listings.address',
			'listings.listing_type_id',
			'listings.region_id',
			'listings.material_category_id',
			'listings.material_type_id',
			'listings.manufacturer_id',
			'listings.quantity',
			'listings.unit_id',
			'listings.color_id',
			'listings.condition_id',
			'listings.delivery_type_id',
			'listings.warranty_period',
			'listings.article',
			'listings.certificate',
			'listings.production_date',
			'listings.service_category_id',
			'listings.service_type_id',
			'listings.service_area',
			'listings.work_schedule',
			'listings.price_per_unit',
			'listings.experience_years',
			'users.name as user_name',
			'users.surname as user_surname',
			'users.phone as user_phone'
		)
		.leftJoin('users', 'listings.user_id', 'users.id')
		.where('listings.id', id)
		.first()

	if (listing) {
		const photos = await db('listings_photo').select('img').where('listing_id', listing.id)
		listing.photos = photos.map(photo => photo.img)
	}

	return listing
}

export const updateListing = async (id: number, listingData: Partial<ListingData>) => {
	await db('listings').where('id', id).update(listingData)
}

export const updateListingPhotos = async (listingId: number, photos: string[]) => {
	await db('listings_photo').where('listing_id', listingId).del()
	if (photos && photos.length > 0) {
		const photoData = photos.map(photo => ({ listing_id: listingId, img: photo }))
		await db('listings_photo').insert(photoData)
	}
}

export const findListingsByUserId = async (userId: number) => {
	const listings = await db('listings as l')
		.select(
			'l.id',
			'l.title',
			'l.description',
			'l.price',
			'l.address',
			'l.created_at',
			'l.listing_type_id',
			'listing_types.type as listing_type',
			'regions.name as region',
			'material_categories.name as material_category',
			'service_categories.name as service_category',
			'manufacturers.name as manufacturer',
			'condition.name as condition'
		)
		.leftJoin('listing_types', 'l.listing_type_id', 'listing_types.id')
		.leftJoin('regions', 'l.region_id', 'regions.id')
		.leftJoin('material_categories', 'l.material_category_id', 'material_categories.id')
		.leftJoin('service_categories', 'l.service_category_id', 'service_categories.id')
		.leftJoin('manufacturers', 'l.manufacturer_id', 'manufacturers.id')
		.leftJoin('condition', 'l.condition_id', 'condition.id')
		.where('l.user_id', userId)
		.orderBy('l.created_at', 'desc')

	for (const listing of listings) {
		const photos = await db('listings_photo').select('img').where('listing_id', listing.id)
		listing.photos = photos.map(photo => photo.img)
	}

	return listings
}

export const deleteListing = async (listingId: number, userId: number) => {
	const deleted = await db('listings').where({ id: listingId, user_id: userId }).del()
	return deleted > 0
}
