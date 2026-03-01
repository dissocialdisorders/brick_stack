import knex from 'knex'
import knexConfig from '../knexfile'

const db = knex(knexConfig.development)

interface Favorite {
	id?: number
	user_id: number
	listing_id: number
}

export const addFavorite = async (
	userId: number,
	listingId: number
): Promise<void> => {
	await db('favorites').insert({ user_id: userId, listing_id: listingId })
}

export const removeFavorite = async (
	userId: number,
	listingId: number
): Promise<void> => {
	await db('favorites').where({ user_id: userId, listing_id: listingId }).del()
}

export const getUserFavorites = async (userId: number): Promise<Favorite[]> => {
	return db('favorites').where({ user_id: userId })
}

export const isFavorite = async (
	userId: number,
	listingId: number
): Promise<boolean> => {
	const favorite = await db('favorites')
		.where({ user_id: userId, listing_id: listingId })
		.first()
	return !!favorite
}
