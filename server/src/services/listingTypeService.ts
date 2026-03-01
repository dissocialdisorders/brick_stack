import * as listingTypeRepository from '../repositories/listingTypeRepository'

export const getAllListingTypes = async () => {
	return listingTypeRepository.getAllListingTypes()
}

export const getListingTypeById = async (id: number) => {
	return listingTypeRepository.getListingTypeById(id)
}
