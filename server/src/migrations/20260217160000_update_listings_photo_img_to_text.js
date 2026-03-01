/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
	return knex.schema.raw(`
		ALTER TABLE listings_photo 
		ALTER COLUMN img TYPE TEXT;
	`)
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
	return knex.schema.raw(`
		ALTER TABLE listings_photo 
		ALTER COLUMN img TYPE VARCHAR(255);
	`)
}
