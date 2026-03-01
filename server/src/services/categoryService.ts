import * as categoryRepository from '../repositories/categoryRepository'

export const getMaterialCategories = async () => {
	return categoryRepository.getMaterialCategories()
}

export const getServiceCategories = async () => {
	return categoryRepository.getServiceCategories()
}

export const getMaterialCategoryById = async (id: number) => {
	return categoryRepository.getMaterialCategoryById(id)
}

export const getServiceCategoryById = async (id: number) => {
	return categoryRepository.getServiceCategoryById(id)
}

export const getMaterialTypesByCategory = async (categoryId: number) => {
	return categoryRepository.getMaterialTypesByCategory(categoryId)
}

export const getServiceTypesByCategory = async (categoryId: number) => {
	return categoryRepository.getServiceTypesByCategory(categoryId)
}

export const getAllMaterialTypes = async () => {
	return categoryRepository.getAllMaterialTypes()
}

export const getAllServiceTypes = async () => {
	return categoryRepository.getAllServiceTypes()
}
