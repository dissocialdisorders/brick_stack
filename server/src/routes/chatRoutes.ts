import { Router } from 'express'
import {
	getChatHistory,
	sendMessage,
	getUserChats,
	getConversation,
} from '../controllers/chatController'
import authMiddleware from '../middleware/authMiddleware'

const router = Router()

router.get('/history/:conversationId', authMiddleware, getChatHistory)
router.get('/conversation/:conversationId', authMiddleware, getConversation)
router.post('/send-message', authMiddleware, sendMessage)
router.get('/user-chats', authMiddleware, getUserChats) // Новый маршрут

export default router
