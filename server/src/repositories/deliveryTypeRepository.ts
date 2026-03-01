import knex from 'knex'
import knexConfig from '../knexfile'

const db = knex(knexConfig.development)

export const getAllDeliveryTypes = async () => {
	return db('delivery_types').select('*').orderBy('name', 'asc')
}

export const getDeliveryTypeById = async (id: number) => {
	return db('delivery_types').where({ id }).first()
}
