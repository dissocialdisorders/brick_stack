import knex from 'knex'
import knexConfig from '../knexfile'

const db = knex(knexConfig.development)

export const getAllConditions = async () => {
	return await db('condition').select('id', 'name').orderBy('id')
}

export const getConditionById = async (id: number) => {
	return await db('condition').where('id', id).first()
}
