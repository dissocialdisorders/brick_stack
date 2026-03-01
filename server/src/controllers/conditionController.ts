import { Request, Response } from 'express'
import * as conditionService from '../services/conditionService'

export const getAllConditions = async (req: Request, res: Response) => {
	try {
		const conditions = await conditionService.getAllConditions()
		res.json(conditions)
	} catch (error) {
		console.error('Ошибка при получении состояний:', error)
		res.status(500).send('Ошибка при получении состояний')
	}
}

export const getConditionById = async (req: Request, res: Response) => {
	try {
		const { id } = req.params
		const condition = await conditionService.getConditionById(Number(id))
		if (condition) {
			res.json(condition)
		} else {
			res.status(404).send('Состояние не найдено')
		}
	} catch (error) {
		console.error('Ошибка при получении состояния:', error)
		res.status(500).send('Ошибка при получении состояния')
	}
}
