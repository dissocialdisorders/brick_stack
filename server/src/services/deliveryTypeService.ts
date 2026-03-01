import * as deliveryTypeRepository from '../repositories/deliveryTypeRepository'

export const getAllDeliveryTypes = async () => {
	return deliveryTypeRepository.getAllDeliveryTypes()
}

export const getDeliveryTypeById = async (id: number) => {
	return deliveryTypeRepository.getDeliveryTypeById(id)
}
