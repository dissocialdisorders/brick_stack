import knex from 'knex'
import knexConfig from '../knexfile'

const db = knex(knexConfig.development)

interface Message {
	id?: number
	conversation_id: number
	sender_id: number
	receiver_id: number
	message_text: string
	timestamp?: Date
}

export const getChatHistory = async (
	conversationId: number
): Promise<Message[]> => {
	return db('messages')
		.where({ conversation_id: conversationId })
		.orderBy('timestamp', 'asc')
}

export const saveMessage = async (message: Message): Promise<void> => {
	await db('messages').insert(message)
}

export const createChat = async (
	user1Id: number,
	user2Id: number
): Promise<number> => {
	// Проверяем, существует ли уже беседа между этими пользователями
	// Учитываем оба варианта: user1-user2 и user2-user1
	const existingChat = await db('conversations')
		.where(function() {
			this.where({ user1_id: user1Id, user2_id: user2Id })
				.orWhere({ user1_id: user2Id, user2_id: user1Id })
		})
		.first()

	if (existingChat) {
		return existingChat.id
	}

	// Создаем новую беседу (всегда user1_id < user2_id для консистентности)
	const [user1, user2] = user1Id < user2Id ? [user1Id, user2Id] : [user2Id, user1Id]
	
	const [conversation] = await db('conversations')
		.insert({
			user1_id: user1,
			user2_id: user2,
		})
		.returning('id')
	return conversation.id
}

export const getUserChatsFromDB = async (userId: number): Promise<any[]> => {
	// Получаем беседы пользователя с информацией о последнем сообщении
	const chats = await db('conversations')
		.where('user1_id', userId)
		.orWhere('user2_id', userId)
		.select('*')
		.orderBy('updated_at', 'desc')

	// Для каждой беседы получаем последнее сообщение
	const chatsWithLastMessage = await Promise.all(
		chats.map(async (chat) => {
			const lastMessage = await db('messages')
				.where('conversation_id', chat.id)
				.orderBy('timestamp', 'desc')
				.first()

			return {
				...chat,
				last_message: lastMessage || null,
			}
		})
	)

	return chatsWithLastMessage
}

export const getConversationById = async (conversationId: number): Promise<any | null> => {
	return db('conversations').where({ id: conversationId }).first()
}
