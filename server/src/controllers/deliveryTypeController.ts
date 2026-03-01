import { Request, Response } from 'express'
import * as deliveryTypeService from '../services/deliveryTypeService'

export const getAllDeliveryTypes = async (req: Request, res: Response) => {
	try {
		const deliveryTypes = await deliveryTypeService.getAllDeliveryTypes()
		res.json(deliveryTypes)
	} catch (error) {
		console.error('Ошибка при получении типов доставки:', error)
		res.status(500).send('Ошибка при получении типов доставки')
	}
}

export const getDeliveryTypeById = async (req: Request, res: Response) => {
	try {
		const { id } = req.params
		const deliveryType = await deliveryTypeService.getDeliveryTypeById(Number(id))
		if (deliveryType) {
			res.json(deliveryType)
		} else {
			res.status(404).send('Тип доставки не найден')
		}
	} catch (error) {
		console.error('Ошибка при получении типа доставки:', error)
		res.status(500).send('Ошибка при получении типа доставки')
	}
}
