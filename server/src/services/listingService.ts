import * as listingRepository from '../repositories/listingRepository'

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

export const createListing = async (listingData: ListingData, photos: string[]) => {
	// Валидация в зависимости от типа объявления
	if (listingData.listing_type_id === 1) {
		// Материал - проверяем обязательные поля
		if (!listingData.material_category_id) {
			throw new Error('Категория материала обязательна')
		}
		if (!listingData.price) {
			throw new Error('Цена обязательна')
		}
		// condition_id используется только для материалов
	} else if (listingData.listing_type_id === 2) {
		// Услуга - проверяем обязательные поля
		if (!listingData.service_category_id) {
			throw new Error('Категория услуги обязательна')
		}
		if (!listingData.price) {
			throw new Error('Цена обязательна')
		}
		// condition_id не используется для услуг - проверяем и удаляем
		if (listingData.condition_id !== undefined && listingData.condition_id !== null) {
			throw new Error('Параметр condition_id не используется для услуг')
		}
		// Очищаем condition_id для услуг (удаляем из объекта)
		delete listingData.condition_id
	}

	const listing = await listingRepository.createListing(listingData)
	if (photos && photos.length > 0) {
		await listingRepository.addListingPhotos(listing.id, photos)
	}
	return listing
}

export const getAllListings = async (filters: any, page: number, limit: number) => {
	const offset = (page - 1) * limit
	const listings = await listingRepository.getAllListings(filters, limit, offset)
	return listings
}

export const countAllListings = async (filters: any) => {
	const total = await listingRepository.countAllListings(filters)
	return total
}

export const getListingById = async (id: number, userId: number | null) => {
	try {
		const listing = await listingRepository.getListingById(id)
		if (listing) {
			listing.is_owner = userId && listing.user_id === userId ? 1 : 0
		}
		return listing
	} catch (error) {
		console.error('Ошибка при получении объявления:', error)
		throw error
	}
}

export const getListingByIdWithIds = async (id: number) => {
	const listing = await listingRepository.getListingByIdWithIds(id)
	return listing
}

export const updateListing = async (
	id: number,
	listingData: Partial<ListingData>,
	photos: string[] | undefined
) => {
	// Проверяем тип объявления для валидации condition_id
	if (listingData.listing_type_id === 2) {
		// Услуга - condition_id не используется
		if (listingData.condition_id !== undefined && listingData.condition_id !== null) {
			throw new Error('Параметр condition_id не используется для услуг')
		}
		// Очищаем condition_id для услуг
		listingData.condition_id = undefined
	} else if (listingData.listing_type_id === undefined) {
		// Если listing_type_id не передан, проверяем существующее объявление
		const existingListing = await listingRepository.getListingById(id)
		if (existingListing && existingListing.listing_type_id === 2) {
			// Это услуга - очищаем condition_id
			delete listingData.condition_id
		}
	} else if (listingData.listing_type_id === 2) {
		// Услуга - condition_id не используется
		if (listingData.condition_id !== undefined && listingData.condition_id !== null) {
			throw new Error('Параметр condition_id не используется для услуг')
		}
		// Очищаем condition_id для услуг
		delete listingData.condition_id
	}

	await listingRepository.updateListing(id, listingData)
	if (photos !== undefined) {
		await listingRepository.updateListingPhotos(id, photos)
	}
}

export const deleteListing = async (listingId: number, userId: number) => {
	return await listingRepository.deleteListing(listingId, userId)
}

export const getListingsByUserId = async (userId: number) => {
	return await listingRepository.findListingsByUserId(userId)
}
