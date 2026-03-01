import { Request, Response } from 'express'
import * as categoryService from '../services/categoryService'

export const getMaterialCategories = async (req: Request, res: Response) => {
	try {
		const categories = await categoryService.getMaterialCategories()
		res.json(categories)
	} catch (error) {
		console.error('Ошибка при получении категорий материалов:', error)
		res.status(500).send('Ошибка при получении категорий материалов')
	}
}

export const getServiceCategories = async (req: Request, res: Response) => {
	try {
		const categories = await categoryService.getServiceCategories()
		res.json(categories)
	} catch (error) {
		console.error('Ошибка при получении категорий услуг:', error)
		res.status(500).send('Ошибка при получении категорий услуг')
	}
}

export const getMaterialTypesByCategory = async (req: Request, res: Response) => {
	try {
		const { id } = req.params
		const categoryId = parseInt(id, 10)

		if (isNaN(categoryId)) {
			return res.status(400).json({ error: 'Неверный ID категории' })
		}

		const types = await categoryService.getMaterialTypesByCategory(categoryId)
		res.json(types)
	} catch (error) {
		console.error('Ошибка при получении типов материалов:', error)
		res.status(500).json({ error: 'Ошибка при получении типов материалов' })
	}
}

export const getServiceTypesByCategory = async (req: Request, res: Response) => {
	try {
		const { id } = req.params
		const categoryId = parseInt(id, 10)

		if (isNaN(categoryId)) {
			return res.status(400).json({ error: 'Неверный ID категории' })
		}

		const types = await categoryService.getServiceTypesByCategory(categoryId)
		res.json(types)
	} catch (error) {
		console.error('Ошибка при получении типов услуг:', error)
		res.status(500).json({ error: 'Ошибка при получении типов услуг' })
	}
}

export const getAllMaterialTypes = async (req: Request, res: Response) => {
	try {
		const types = await categoryService.getAllMaterialTypes()
		res.json(types)
	} catch (error) {
		console.error('Ошибка при получении всех типов материалов:', error)
		res.status(500).send('Ошибка при получении типов материалов')
	}
}

export const getAllServiceTypes = async (req: Request, res: Response) => {
	try {
		const types = await categoryService.getAllServiceTypes()
		res.json(types)
	} catch (error) {
		console.error('Ошибка при получении всех типов услуг:', error)
		res.status(500).send('Ошибка при получении типов услуг')
	}
}
