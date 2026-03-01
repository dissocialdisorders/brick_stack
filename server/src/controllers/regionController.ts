import { Request, Response } from 'express'
import * as regionService from '../services/regionService'

export const getAllRegions = async (req: Request, res: Response) => {
	try {
		const regions = await regionService.getAllRegions()
		res.json(regions)
	} catch (error) {
		console.error('Ошибка при получении регионов:', error)
		res.status(500).send('Ошибка при получении регионов')
	}
}

export const getRegionById = async (req: Request, res: Response) => {
	try {
		const { id } = req.params
		const region = await regionService.getRegionById(Number(id))
		if (region) {
			res.json(region)
		} else {
			res.status(404).send('Регион не найден')
		}
	} catch (error) {
		console.error('Ошибка при получении региона:', error)
		res.status(500).send('Ошибка при получении региона')
	}
}

export const getRegionsByParent = async (req: Request, res: Response) => {
	try {
		const { parentId } = req.query
		const parentIdNum = parseInt(parentId as string, 10)

		if (isNaN(parentIdNum)) {
			return res.status(400).json({ error: 'Неверный ID родительского региона' })
		}

		const regions = await regionService.getRegionsByParent(parentIdNum)
		res.json(regions)
	} catch (error) {
		console.error('Ошибка при получении регионов:', error)
		res.status(500).send('Ошибка при получении регионов')
	}
}

export const getTopLevelRegions = async (req: Request, res: Response) => {
	try {
		const regions = await regionService.getTopLevelRegions()
		res.json(regions)
	} catch (error) {
		console.error('Ошибка при получении регионов верхнего уровня:', error)
		res.status(500).send('Ошибка при получении регионов')
	}
}
