import knex from 'knex'
import knexConfig from '../knexfile'

const db = knex(knexConfig.development)

export const getAllListingTypes = async () => {
	return db('listing_types').select('*')
}

export const getListingTypeById = async (id: number) => {
	return db('listing_types').where({ id }).first()
}
