import { Request, Response } from 'express'
import * as listingTypeService from '../services/listingTypeService'

export const getAllListingTypes = async (req: Request, res: Response) => {
	try {
		const listingTypes = await listingTypeService.getAllListingTypes()
		res.json(listingTypes)
	} catch (error) {
		console.error('Ошибка при получении типов объявлений:', error)
		res.status(500).send('Ошибка при получении типов объявлений')
	}
}

export const getListingTypeById = async (req: Request, res: Response) => {
	try {
		const { id } = req.params
		const listingType = await listingTypeService.getListingTypeById(Number(id))
		if (listingType) {
			res.json(listingType)
		} else {
			res.status(404).send('Тип объявления не найден')
		}
	} catch (error) {
		console.error('Ошибка при получении типа объявления:', error)
		res.status(500).send('Ошибка при получении типа объявления')
	}
}
