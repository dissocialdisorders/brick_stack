import { Request, Response } from 'express'
import * as manufacturerService from '../services/manufacturerService'

export const getAllManufacturers = async (req: Request, res: Response) => {
	try {
		const manufacturers = await manufacturerService.getAllManufacturers()
		res.json(manufacturers)
	} catch (error) {
		console.error('Ошибка при получении производителей:', error)
		res.status(500).send('Ошибка при получении производителей')
	}
}

export const getManufacturerById = async (req: Request, res: Response) => {
	try {
		const { id } = req.params
		const manufacturer = await manufacturerService.getManufacturerById(Number(id))
		if (manufacturer) {
			res.json(manufacturer)
		} else {
			res.status(404).send('Производитель не найден')
		}
	} catch (error) {
		console.error('Ошибка при получении производителя:', error)
		res.status(500).send('Ошибка при получении производителя')
	}
}
