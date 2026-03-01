import * as unitRepository from '../repositories/unitRepository'

export const getAllUnits = async () => {
	return unitRepository.getAllUnits()
}

export const getUnitById = async (id: number) => {
	return unitRepository.getUnitById(id)
}
