// В проде при открытии с myqanda.ru берётся текущий origin. Для локальной разработки — .env или localhost.
const getApiBaseUrl = (): string => {
	if (import.meta.env.VITE_API_BASE_URL) {
		return import.meta.env.VITE_API_BASE_URL
	}
	if (typeof window !== 'undefined') {
		return window.location.origin + '/api'
	}
	return 'http://localhost:3000/api'
}

export const API_BASE_URL = getApiBaseUrl()

/** URL бэкенда для WebSocket (тот же хост, что и API, протокол ws/wss). */
export const getWsUrl = (): string => {
	const api = getApiBaseUrl()
	const url = new URL(api)
	const protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
	return `${protocol}//${url.host}`
}
