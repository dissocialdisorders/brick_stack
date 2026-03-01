import knex from 'knex'
import knexConfig from '../knexfile'

const db = knex(knexConfig.development)

interface ViewHistory {
	id?: number
	user_id: number
	listing_id: number
	viewed_at?: Date
}

export const addViewHistory = async (
	userId: number,
	listingId: number
): Promise<void> => {
	const existingEntry = await db('view_history')
		.where({ user_id: userId, listing_id: listingId })
		.first()

	if (!existingEntry) {
		await db('view_history').insert({ user_id: userId, listing_id: listingId })
	} else {
		// Обновляем время просмотра при повторном просмотре
		await db('view_history')
			.where({ user_id: userId, listing_id: listingId })
			.update({ viewed_at: db.fn.now() })
	}
}

export const getViewHistoryByUser = async (
	userId: number
): Promise<any[]> => {
	const viewHistory = await db('view_history as vh')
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
			'condition.name as condition',
			'users.name as user_name',
			'users.surname as user_surname',
			'users.phone as user_phone',
			'users.id as user_id',
			'vh.viewed_at'
		)
		.leftJoin('listings as l', 'vh.listing_id', 'l.id')
		.leftJoin('listing_types', 'l.listing_type_id', 'listing_types.id')
		.leftJoin('regions', 'l.region_id', 'regions.id')
		.leftJoin('material_categories', 'l.material_category_id', 'material_categories.id')
		.leftJoin('service_categories', 'l.service_category_id', 'service_categories.id')
		.leftJoin('manufacturers', 'l.manufacturer_id', 'manufacturers.id')
		.leftJoin('condition', 'l.condition_id', 'condition.id')
		.leftJoin('users', 'l.user_id', 'users.id')
		.where('vh.user_id', userId)
		.orderBy('vh.viewed_at', 'desc')

	// Получаем фотографии для каждого объявления
	for (const listing of viewHistory) {
		const photos = await db('listings_photo')
			.select('img')
			.where('listing_id', listing.id)
		listing.photos = photos.map(photo => photo.img)
	}

	return viewHistory
}

export default { addViewHistory, getViewHistoryByUser }
