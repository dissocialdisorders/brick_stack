import * as manufacturerRepository from '../repositories/manufacturerRepository'

export const getAllManufacturers = async () => {
	return manufacturerRepository.getAllManufacturers()
}

export const getManufacturerById = async (id: number) => {
	return manufacturerRepository.getManufacturerById(id)
}

export const createManufacturer = async (name: string, country?: string) => {
	return manufacturerRepository.createManufacturer(name, country)
}
