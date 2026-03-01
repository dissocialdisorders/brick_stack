import knex from 'knex'
import knexConfig from '../knexfile'

const db = knex(knexConfig.development)

export const getAllUnits = async () => {
	return db('units').select('*').orderBy('name', 'asc')
}

export const getUnitById = async (id: number) => {
	return db('units').where({ id }).first()
}
