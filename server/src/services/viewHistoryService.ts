import viewHistoryRepository from '../repositories/viewHistoryRepository'

export const addViewHistory = async (
	userId: number,
	listingId: number
): Promise<void> => {
	await viewHistoryRepository.addViewHistory(userId, listingId)
}

export const getViewHistoryByUser = async (userId: number): Promise<any[]> => {
	return await viewHistoryRepository.getViewHistoryByUser(userId)
}

export default { addViewHistory, getViewHistoryByUser }
