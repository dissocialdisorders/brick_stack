import knex from 'knex'
import knexConfig from '../knexfile'

const db = knex(knexConfig.development)

export const getAllManufacturers = async () => {
	return db('manufacturers').select('*').orderBy('name', 'asc')
}

export const getManufacturerById = async (id: number) => {
	return db('manufacturers').where({ id }).first()
}

export const createManufacturer = async (name: string, country?: string) => {
	const [manufacturer] = await db('manufacturers')
		.insert({ name, country })
		.returning('*')
	return manufacturer
}
