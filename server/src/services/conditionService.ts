import * as conditionRepository from '../repositories/conditionRepository'

export const getAllConditions = async () => {
	return conditionRepository.getAllConditions()
}

export const getConditionById = async (id: number) => {
	return conditionRepository.getConditionById(id)
}
