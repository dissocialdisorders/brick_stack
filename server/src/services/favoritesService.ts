import * as favoritesRepository from '../repositories/favoritesRepository'
import { getListingById } from '../repositories/listingRepository'

export const addFavoriteService = async (
	userId: number,
	listingId: number
): Promise<void> => {
	await favoritesRepository.addFavorite(userId, listingId)
}

export const removeFavoriteService = async (
	userId: number,
	listingId: number
): Promise<void> => {
	await favoritesRepository.removeFavorite(userId, listingId)
}

export const getUserFavoritesService = async (
	userId: number
): Promise<any[]> => {
	const favorites = await favoritesRepository.getUserFavorites(userId)

	const listingDetailsPromises = favorites.map(async favorite => {
		return await getListingById(favorite.listing_id)
	})

	return await Promise.all(listingDetailsPromises)
}

export const isFavoriteService = async (
	userId: number,
	listingId: number
): Promise<boolean> => {
	return await favoritesRepository.isFavorite(userId, listingId)
}
