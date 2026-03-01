import express from 'express'
const cors = require('cors')
const cookieParser = require('cookie-parser')
import knex from 'knex'
import knexConfig from './knexfile'
import authRoutes from './routes/authRoutes'
import listingRoutes from './routes/listingRoutes'
import userRoutes from './routes/userRoutes'
import manufacturerRoutes from './routes/manufacturerRoutes'
import categoryRoutes from './routes/categoryRoutes'
import unitRoutes from './routes/unitRoutes'
import deliveryTypeRoutes from './routes/deliveryTypeRoutes'
import regionRoutes from './routes/regionRoutes'
import listingTypeRoutes from './routes/listingTypeRoutes'
import conditionRoutes from './routes/conditionRoutes'
const bodyParser = require('body-parser')
import chatRoutes from './routes/chatRoutes'
import { Server as WebSocketServer, WebSocket } from 'ws'
import http from 'http'
import { handleMessage } from './controllers/chatController'
import { addClient, removeClient } from './services/chatService'
import favoritesRoutes from './routes/favoritesRoutes'
import viewHistoryRoutes from './routes/viewHistoryRoutes'
import recommendationsRoutes from './routes/recommendationsRoutes'

const app = express()
const PORT = process.env.PORT || 3000
const server = http.createServer(app)
const wss = new WebSocketServer({ server })
const allowedOrigins = [
	'http://localhost:5173',
	'https://myqanda.ru',
	'http://myqanda.ru',
	'https://www.myqanda.ru',
	'http://www.myqanda.ru',
]
const corsOptions = {
	origin: (origin: string | undefined, cb: (err: Error | null, allow?: boolean) => void) => {
		if (!origin || allowedOrigins.includes(origin)) return cb(null, true)
		cb(null, false)
	},
	credentials: true,
}

app.use(bodyParser.json({ limit: '50mb' }))
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }))
app.use(cors(corsOptions))
app.use(express.json())
app.use(cookieParser())
app.use('/api/view-history', viewHistoryRoutes)

app.use('/api/auth', authRoutes)
app.use('/api', listingRoutes)
app.use('/api/user', userRoutes)
app.use('/api/manufacturers', manufacturerRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/units', unitRoutes)
app.use('/api/delivery-types', deliveryTypeRoutes)
app.use('/api/regions', regionRoutes)
app.use('/api/listing-types', listingTypeRoutes)
app.use('/api/conditions', conditionRoutes)
app.use('/api/favorites', favoritesRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/recommendations', recommendationsRoutes)

wss.on('connection', (ws: WebSocket) => {
	console.log('New WebSocket connection')
	addClient(ws)

	ws.on('message', (message: string) => {
		handleMessage(ws, message)
	})

	ws.on('close', () => {
		console.log('WebSocket connection closed')
		removeClient(ws)
	})
})

// Проверка подключения к БД перед стартом
const db = knex(knexConfig.development)
db.raw('SELECT 1')
	.then(() => {
		console.log('Database connection OK')
		server.listen(PORT, () => {
			console.log(`Server is running on port ${PORT}`)
		})
	})
	.catch((err: Error) => {
		console.error('Database connection failed:', err.message)
		console.error('Убедитесь, что PostgreSQL запущен и в server/src/knexfile.ts указаны верные host, user, password, database (по умолчанию: localhost, postgres, postgres, esoft)')
		process.exit(1)
	})
