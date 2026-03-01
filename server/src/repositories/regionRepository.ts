import knex from 'knex'
import knexConfig from '../knexfile'

const db = knex(knexConfig.development)

export const getAllRegions = async () => {
	return db('regions').select('*').orderBy('name', 'asc')
}

export const getRegionById = async (id: number) => {
	return db('regions').where({ id }).first()
}

export const getRegionsByParent = async (parentId: number) => {
	return db('regions')
		.where({ parent_id: parentId })
		.select('*')
		.orderBy('name', 'asc')
}

export const getTopLevelRegions = async () => {
	return db('regions')
		.whereNull('parent_id')
		.select('*')
		.orderBy('name', 'asc')
}
