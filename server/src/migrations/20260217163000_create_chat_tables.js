/**
 * Миграция для создания таблиц чатов (conversations и messages)
 * 
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
	// Таблица бесед (conversations)
	await knex.schema.createTable('conversations', table => {
		table.increments('id').primary()
		table.integer('user1_id').unsigned().references('id').inTable('users').onDelete('CASCADE').notNullable()
		table.integer('user2_id').unsigned().references('id').inTable('users').onDelete('CASCADE').notNullable()
		table.timestamps(true, true)
		// Уникальность пары пользователей (чтобы не было дубликатов бесед)
		table.unique(['user1_id', 'user2_id'])
		table.index(['user1_id'])
		table.index(['user2_id'])
	})

	// Таблица сообщений (messages)
	await knex.schema.createTable('messages', table => {
		table.increments('id').primary()
		table.integer('conversation_id').unsigned().references('id').inTable('conversations').onDelete('CASCADE').notNullable()
		table.integer('sender_id').unsigned().references('id').inTable('users').onDelete('CASCADE').notNullable()
		table.integer('receiver_id').unsigned().references('id').inTable('users').onDelete('CASCADE').notNullable()
		table.text('message_text').notNullable()
		table.timestamp('timestamp').defaultTo(knex.fn.now()).notNullable()
		table.index(['conversation_id'])
		table.index(['sender_id'])
		table.index(['receiver_id'])
		table.index(['timestamp'])
	})
}

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
	await knex.schema.dropTableIfExists('messages')
	await knex.schema.dropTableIfExists('conversations')
}
