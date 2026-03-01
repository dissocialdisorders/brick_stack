import React, { useEffect, useState, useRef } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import { Button, Input, List, Card } from 'antd'
import { useAppSelector } from '../../hooks'
import { Message } from '../../types'
import './ChatRoom.css'
import { API_BASE_URL, getWsUrl } from '../../config'
const { TextArea } = Input
import useAxios from '../../AxiosHook/useAxios'

interface User {
	id: number
	name: string
	surname: string
	phone: string
}

const ChatRoom: React.FC = () => {
	const { id } = useParams<{ id: string }>()
	const [messages, setMessages] = useState<Message[]>([])
	const [newMessage, setNewMessage] = useState('')
	const [receiver, setReceiver] = useState<User | null>(null)
	const ws = useRef<WebSocket | null>(null)
	const user = useAppSelector(state => state.user.user)
	const [receiverId, setReceiverId] = useState<number | null>(null)
	const [isWsConnected, setIsWsConnected] = useState(false)

	const { get } = useAxios()

	useEffect(() => {
		const fetchChatData = async () => {
			try {
				const accessToken = localStorage.getItem('accessToken')
				if (!accessToken) {
					throw new Error('Нет токена доступа')
				}

				// Получаем историю сообщений
				const messagesResponse = await axios.get(`${API_BASE_URL}/chat/history/${id}`, {
					headers: {
						Authorization: `Bearer ${accessToken}`,
					},
				})

				const messages = messagesResponse.data.sort((a, b) => a.id - b.id)
				setMessages(messages)

				// Получаем информацию о чате для определения второго участника
				const conversationResponse = await axios.get(
					`${API_BASE_URL}/chat/conversation/${id}`,
					{
						headers: {
							Authorization: `Bearer ${accessToken}`,
						},
					}
				)

				const conversation = conversationResponse.data
				if (conversation && user?.id) {
					// Определяем второго участника чата
					const otherUserId =
						conversation.user1_id === user.id
							? conversation.user2_id
							: conversation.user1_id
					setReceiverId(otherUserId)

					// Если есть сообщения, используем их для определения получателя (для совместимости)
					if (messages.length > 0) {
						const message = messages[0]
						const messageOtherUserId =
							message.sender_id === user.id
								? message.receiver_id
								: message.sender_id
						// Проверяем, что они совпадают
						if (messageOtherUserId === otherUserId) {
							setReceiverId(otherUserId)
						}
					}

					// Получаем информацию о втором участнике
					if (otherUserId) {
						const userResponse = await axios.get(
							`${API_BASE_URL}/user/profile/${otherUserId}`,
							{
								headers: {
									Authorization: `Bearer ${accessToken}`,
								},
							}
						)
						setReceiver(userResponse.data.user)
					}
				}
			} catch (error) {
				console.error('Ошибка при получении данных чата:', error)
			}
		}

		fetchChatData()

		const wsUrl = getWsUrl()
		ws.current = new WebSocket(wsUrl)
		ws.current.onopen = () => {
			console.log('Connected to WebSocket')
			setIsWsConnected(true)
		}
		ws.current.onmessage = event => {
			const message: Message = JSON.parse(event.data)
			setMessages(prevMessages => [...prevMessages, message])
		}
		ws.current.onclose = () => {
			console.log('Disconnected from WebSocket')
			setIsWsConnected(false)
		}

		return () => {
			setIsWsConnected(false)
			ws.current?.close()
		}
	}, [id, user?.id])

	// Периодическая подгрузка истории чата (чтобы видеть сообщения без перезагрузки, даже без WebSocket)
	const POLL_INTERVAL_MS = 3000
	useEffect(() => {
		const accessToken = localStorage.getItem('accessToken')
		if (!accessToken || !id) return

		const fetchHistory = async () => {
			try {
				const res = await axios.get(`${API_BASE_URL}/chat/history/${id}`, {
					headers: { Authorization: `Bearer ${accessToken}` },
				})
				const list = Array.isArray(res.data) ? res.data : []
				setMessages(list.sort((a: Message, b: Message) => (a.id ?? 0) - (b.id ?? 0)))
			} catch {
				// тихо игнорируем ошибки polling
			}
		}

		const timerId = setInterval(fetchHistory, POLL_INTERVAL_MS)
		return () => clearInterval(timerId)
	}, [id])

	const handleSendMessage = async () => {
		if (!newMessage.trim()) return
		if (!receiverId || !user?.id) return

		const text = newMessage.trim()
		setNewMessage('')

		const messagePayload: Message = {
			conversation_id: Number(id),
			sender_id: user.id,
			receiver_id: receiverId,
			message_text: text,
			timestamp: new Date(),
		}

		// Пробуем отправить через WebSocket
		if (ws.current?.readyState === WebSocket.OPEN) {
			try {
				ws.current.send(JSON.stringify(messagePayload))
				return
			} catch (e) {
				console.warn('WebSocket send failed, falling back to REST', e)
			}
		}

		// Запасной вариант: отправка через REST API
		try {
			const accessToken = localStorage.getItem('accessToken')
			if (!accessToken) return
			await axios.post(
				`${API_BASE_URL}/chat/send-message`,
				{ receiverId, message: text },
				{ headers: { Authorization: `Bearer ${accessToken}` } }
			)
			setMessages(prev => [...prev, { ...messagePayload, id: Date.now() }])
		} catch (error) {
			console.error('Ошибка отправки сообщения:', error)
			setNewMessage(text)
		}
	}

	const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault()
			handleSendMessage()
		}
	}

	return (
		<div className='chat-room'>
			{receiver && (
				<Card className='receiver-info'>
					<p>
						<strong>Имя:</strong> {receiver.name} {receiver.surname}
					</p>
					<p>
						<strong>Телефон:</strong> {receiver.phone}
					</p>
				</Card>
			)}
			<List
				className='message-list'
				itemLayout='horizontal'
				dataSource={messages}
				renderItem={message => (
					<List.Item>
						<List.Item.Meta
							title={
								message.sender_id === user?.id
									? 'Вы'
									: receiver
									? `${receiver.name} ${receiver.surname}`
									: 'Загрузка...'
							}
							description={message.message_text}
						/>
					</List.Item>
				)}
			/>
			<TextArea
				rows={4}
				value={newMessage}
				onChange={e => setNewMessage(e.target.value)}
				onKeyPress={handleKeyPress}
				placeholder='Напишите сообщение...'
			/>
			<Button
				type='primary'
				onClick={() => handleSendMessage()}
				disabled={!newMessage.trim() || !receiverId || !user?.id}
			>
				Отправить
			</Button>
		</div>
	)
}

export default ChatRoom
