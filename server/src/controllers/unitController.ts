import { Request, Response } from 'express'
import * as unitService from '../services/unitService'

export const getAllUnits = async (req: Request, res: Response) => {
	try {
		const units = await unitService.getAllUnits()
		res.json(units)
	} catch (error) {
		console.error('Ошибка при получении единиц измерения:', error)
		res.status(500).send('Ошибка при получении единиц измерения')
	}
}

export const getUnitById = async (req: Request, res: Response) => {
	try {
		const { id } = req.params
		const unit = await unitService.getUnitById(Number(id))
		if (unit) {
			res.json(unit)
		} else {
			res.status(404).send('Единица измерения не найдена')
		}
	} catch (error) {
		console.error('Ошибка при получении единицы измерения:', error)
		res.status(500).send('Ошибка при получении единицы измерения')
	}
}
