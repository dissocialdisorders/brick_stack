import * as regionRepository from '../repositories/regionRepository'

export const getAllRegions = async () => {
	return regionRepository.getAllRegions()
}

export const getRegionById = async (id: number) => {
	return regionRepository.getRegionById(id)
}

export const getRegionsByParent = async (parentId: number) => {
	return regionRepository.getRegionsByParent(parentId)
}

export const getTopLevelRegions = async () => {
	return regionRepository.getTopLevelRegions()
}
