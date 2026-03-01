import knex from 'knex'
import knexConfig from '../knexfile'

const db = knex(knexConfig.development)

interface Listing {
	id: number
	title: string
	description: string
	price: number
	address: string
	listing_type_id: number
	material_category_id?: number
	service_category_id?: number
	manufacturer_id?: number
	material_category?: string
	service_category?: string
	manufacturer?: string
	condition?: string
	user_name: string
	user_surname: string
	user_phone: string | null
	user_id: number
	photos: string[]
}

export const getViewedListingsByUser = async (userId: number): Promise<Listing[]> => {
	const viewedListings = await db('view_history as vh')
		.select(
			'l.id',
			'l.title',
			'l.description',
			'l.price',
			'l.address',
			'l.listing_type_id',
			'l.material_category_id',
			'l.service_category_id',
			'l.manufacturer_id',
			'material_categories.name as material_category',
			'service_categories.name as service_category',
			'manufacturers.name as manufacturer',
			'condition.name as condition',
			'users.name as user_name',
			'users.surname as user_surname',
			'users.phone as user_phone',
			'users.id as user_id'
		)
		.join('listings as l', 'vh.listing_id', 'l.id')
		.leftJoin('material_categories', 'l.material_category_id', 'material_categories.id')
		.leftJoin('service_categories', 'l.service_category_id', 'service_categories.id')
		.leftJoin('manufacturers', 'l.manufacturer_id', 'manufacturers.id')
		.leftJoin('condition', 'l.condition_id', 'condition.id')
		.leftJoin('users', 'l.user_id', 'users.id')
		.where('vh.user_id', userId)

	// Получаем фотографии
	for (const listing of viewedListings) {
		const photos = await db('listings_photo')
			.select('img')
			.where('listing_id', listing.id)
		listing.photos = photos.map(photo => photo.img)
	}

	return viewedListings
}

export const getRecommendedListings = async (userId: number): Promise<Listing[]> => {
	const viewedListings = await getViewedListingsByUser(userId)

	if (viewedListings.length === 0) {
		return []
	}

	// Собираем категории и производителей из просмотренных объявлений
	const materialCategoryIds = viewedListings
		.map(listing => listing.material_category_id)
		.filter(id => id !== null && id !== undefined) as number[]

	const serviceCategoryIds = viewedListings
		.map(listing => listing.service_category_id)
		.filter(id => id !== null && id !== undefined) as number[]

	const manufacturerIds = viewedListings
		.map(listing => listing.manufacturer_id)
		.filter(id => id !== null && id !== undefined) as number[]

	const viewedListingIds = viewedListings.map(listing => listing.id)

	// Ищем похожие объявления по категориям и производителям
	const recommendedListings = await db('listings as l')
		.select(
			'l.id',
			'l.title',
			'l.description',
			'l.price',
			'l.address',
			'l.listing_type_id',
			'l.material_category_id',
			'l.service_category_id',
			'l.manufacturer_id',
			'material_categories.name as material_category',
			'service_categories.name as service_category',
			'manufacturers.name as manufacturer',
			'condition.name as condition',
			'users.name as user_name',
			'users.surname as user_surname',
			'users.phone as user_phone',
			'users.id as user_id'
		)
		.leftJoin('material_categories', 'l.material_category_id', 'material_categories.id')
		.leftJoin('service_categories', 'l.service_category_id', 'service_categories.id')
		.leftJoin('manufacturers', 'l.manufacturer_id', 'manufacturers.id')
		.leftJoin('condition', 'l.condition_id', 'condition.id')
		.leftJoin('users', 'l.user_id', 'users.id')
		.where(builder => {
			if (materialCategoryIds.length > 0) {
				builder.whereIn('l.material_category_id', materialCategoryIds)
			}
			if (serviceCategoryIds.length > 0) {
				builder.orWhereIn('l.service_category_id', serviceCategoryIds)
			}
			if (manufacturerIds.length > 0) {
				builder.orWhereIn('l.manufacturer_id', manufacturerIds)
			}
		})
		.whereNotIn('l.id', viewedListingIds) // Исключаем уже просмотренные
		.limit(10)

	// Получаем фотографии
	for (const listing of recommendedListings) {
		const photos = await db('listings_photo')
			.select('img')
			.where('listing_id', listing.id)
		listing.photos = photos.map(photo => photo.img)
	}

	return recommendedListings
}

export default { getViewedListingsByUser, getRecommendedListings }
