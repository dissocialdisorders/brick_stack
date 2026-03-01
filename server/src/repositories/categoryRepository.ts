import knex from 'knex'
import knexConfig from '../knexfile'

const db = knex(knexConfig.development)

export const getMaterialCategories = async () => {
	return db('material_categories')
		.select('*')
		.orderBy('name', 'asc')
}

export const getServiceCategories = async () => {
	return db('service_categories')
		.select('*')
		.orderBy('name', 'asc')
}

export const getMaterialCategoryById = async (id: number) => {
	return db('material_categories').where({ id }).first()
}

export const getServiceCategoryById = async (id: number) => {
	return db('service_categories').where({ id }).first()
}

export const getMaterialTypesByCategory = async (categoryId: number) => {
	return db('material_types')
		.where({ category_id: categoryId })
		.select('*')
		.orderBy('name', 'asc')
}

export const getServiceTypesByCategory = async (categoryId: number) => {
	return db('service_types')
		.where({ category_id: categoryId })
		.select('*')
		.orderBy('name', 'asc')
}

export const getAllMaterialTypes = async () => {
	return db('material_types').select('*').orderBy('name', 'asc')
}

export const getAllServiceTypes = async () => {
	return db('service_types').select('*').orderBy('name', 'asc')
}
