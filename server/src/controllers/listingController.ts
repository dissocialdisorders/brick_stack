import { Request, Response } from 'express'
import * as listingService from '../services/listingService'
import { verifyAccessToken } from '../services/tokenService'

export const createListing = async (req: Request, res: Response) => {
	try {
		const authHeader = req.headers.authorization
		if (!authHeader) {
			return res.status(401).send('Unauthorized')
		}

		const token = authHeader.split(' ')[1]
		const userPayload = verifyAccessToken(token)

		const {
			listing_type_id,
			title,
			description,
			price,
			address,
			region_id,
			
			// Поля для материалов
			material_category_id,
			material_type_id,
			manufacturer_id,
			quantity,
			unit_id,
			color_id,
			condition_id,
			delivery_type_id,
			warranty_period,
			// article - не принимается от клиента, генерируется автоматически
			certificate,
			production_date,
			
			// Поля для услуг
			service_category_id,
			service_type_id,
			service_area,
			work_schedule,
			price_per_unit,
			experience_years,
			
			photos,
		} = req.body

		// Валидация: condition_id используется только для материалов
		if (listing_type_id === 2 && condition_id !== undefined && condition_id !== null) {
			return res.status(400).send('Параметр condition_id не используется для услуг')
		}

		// condition_id используется только для материалов (listing_type_id === 1)
		// Для услуг (listing_type_id === 2) он должен быть undefined
		const conditionIdForMaterial = listing_type_id === 1 ? condition_id : undefined

		// Генерируем артикул автоматически: LIST-{timestamp}-{random}
		const generateArticle = () => {
			const timestamp = Date.now()
			const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
			return `LIST-${timestamp}-${random}`
		}

		const listingData = {
			user_id: userPayload.id,
			listing_type_id,
			title,
			description,
			price,
			address,
			region_id,
			material_category_id,
			material_type_id,
			manufacturer_id,
			quantity,
			unit_id,
			color_id,
			condition_id: conditionIdForMaterial,
			delivery_type_id,
			warranty_period,
			article: generateArticle(), // Автоматическая генерация артикула
			certificate,
			production_date,
			service_category_id,
			service_type_id,
			service_area,
			work_schedule,
			price_per_unit,
			experience_years,
		}

		const listing = await listingService.createListing(listingData, photos || [])

		res.status(201).json(listing)
	} catch (error) {
		console.error('Ошибка при создании объявления:', error)
		const errorMessage = error instanceof Error ? error.message : 'Ошибка при создании объявления'
		res.status(400).send(errorMessage)
	}
}

export const getAllListings = async (req: Request, res: Response) => {
	try {
		const filters = req.query
		const page = parseInt(req.query.page as string, 10) || 1
		const limit = parseInt(req.query.limit as string, 10) || 10

		const [listings, total] = await Promise.all([
			listingService.getAllListings(filters, page, limit),
			listingService.countAllListings(filters),
		])

		res.json({
			listings,
			total: Number(total),
			page,
			pages: Math.ceil(Number(total) / limit),
		})
	} catch (error) {
		console.error('Ошибка при получении объявлений:', error)
		res.status(500).send('Ошибка при получении объявлений')
	}
}

export const getListingById = async (req: Request, res: Response) => {
	try {
		const { id } = req.params
		const authHeader = req.headers.authorization
		let userId = null

		if (authHeader) {
			try {
				const token = authHeader.split(' ')[1]
				const userPayload = verifyAccessToken(token)
				userId = userPayload.id
			} catch (error) {
				// Токен невалиден, но продолжаем без userId
			}
		}

		const listing = await listingService.getListingById(Number(id), userId)
		if (listing) {
			res.json(listing)
		} else {
			res.status(404).send('Объявление не найдено')
		}
	} catch (error) {
		console.error('Ошибка при получении объявления:', error)
		res.status(500).send('Ошибка при получении объявления')
	}
}

export const getListingByIdWithIds = async (req: Request, res: Response) => {
	try {
		const { id } = req.params
		const authHeader = req.headers.authorization
		if (!authHeader) {
			return res.status(401).send('Unauthorized')
		}

		const token = authHeader.split(' ')[1]
		const userPayload = verifyAccessToken(token)

		const listing = await listingService.getListingByIdWithIds(Number(id))
		
		if (!listing) {
			return res.status(404).send('Объявление не найдено')
		}

		// Проверяем, что пользователь является владельцем
		if (listing.user_id !== userPayload.id) {
			return res.status(403).send('Нет доступа к редактированию этого объявления')
		}

		res.json(listing)
	} catch (error) {
		console.error('Ошибка при получении объявления для редактирования:', error)
		res.status(500).send('Ошибка при получении объявления')
	}
}

export const updateListing = async (req: Request, res: Response) => {
	try {
		const authHeader = req.headers.authorization
		if (!authHeader) {
			return res.status(401).send('Unauthorized')
		}

		const token = authHeader.split(' ')[1]
		const userPayload = verifyAccessToken(token)

		const { id } = req.params
		
		// Проверяем права доступа
		const existingListing = await listingService.getListingById(Number(id), userPayload.id)
		if (!existingListing) {
			return res.status(404).send('Объявление не найдено')
		}
		if (existingListing.is_owner !== 1) {
			return res.status(403).send('Нет доступа к редактированию этого объявления')
		}

		const {
			listing_type_id,
			title,
			description,
			price,
			address,
			region_id,
			material_category_id,
			material_type_id,
			manufacturer_id,
			quantity,
			unit_id,
			color_id,
			condition_id,
			delivery_type_id,
			warranty_period,
			// article - не принимается от клиента, остается прежним
			certificate,
			production_date,
			service_category_id,
			service_type_id,
			service_area,
			work_schedule,
			price_per_unit,
			experience_years,
			photos,
		} = req.body

		// Определяем тип объявления для валидации condition_id
		const finalListingTypeId = listing_type_id || existingListing.listing_type_id
		
		// Валидация: condition_id используется только для материалов
		if (finalListingTypeId === 2 && condition_id !== undefined && condition_id !== null) {
			return res.status(400).send('Параметр condition_id не используется для услуг')
		}
		
		// condition_id используется только для материалов (listing_type_id === 1)
		// Для услуг (listing_type_id === 2) он должен быть undefined
		const conditionIdForMaterial = finalListingTypeId === 1 ? condition_id : undefined

		const listingData: any = {
			listing_type_id,
			title,
			description,
			price,
			address,
			region_id,
			material_category_id,
			material_type_id,
			manufacturer_id,
			quantity,
			unit_id,
			color_id,
			condition_id: conditionIdForMaterial,
			delivery_type_id,
			warranty_period,
			article: existingListing.article, // Артикул не изменяется, остается прежним
			certificate,
			production_date,
			service_category_id,
			service_type_id,
			service_area,
			work_schedule,
			price_per_unit,
			experience_years,
		}

		// Удаляем undefined значения
		Object.keys(listingData).forEach(key => {
			if (listingData[key] === undefined || listingData[key] === null) {
				delete listingData[key]
			}
		})

		await listingService.updateListing(Number(id), listingData, photos)

		res.status(200).send('Объявление успешно обновлено')
	} catch (error) {
		console.error('Ошибка при обновлении объявления:', error)
		const errorMessage = error instanceof Error ? error.message : 'Ошибка при обновлении объявления'
		res.status(400).send(errorMessage)
	}
}

export const deleteListing = async (req: Request, res: Response) => {
	try {
		const authHeader = req.headers.authorization
		if (!authHeader) {
			return res.status(401).send('Unauthorized')
		}

		const token = authHeader.split(' ')[1]
		const userPayload = verifyAccessToken(token)

		const { id } = req.params

		const deleted = await listingService.deleteListing(Number(id), userPayload.id)
		if (deleted) {
			res.status(200).send('Объявление успешно удалено')
		} else {
			res.status(404).send('Объявление не найдено или нет доступа')
		}
	} catch (error) {
		console.error('Ошибка при удалении объявления:', error)
		res.status(500).send('Ошибка при удалении объявления')
	}
}
