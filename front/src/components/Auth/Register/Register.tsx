import React, { useState } from 'react'
import { Form, Input, Button } from 'antd'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch } from '../../../hooks'
import { setUser } from '../../../store/userSlice'
import './Register.css'
import useAxios from '../../../AxiosHook/useAxios'
import ErrorMessage from '../../ErrorMessage/ErrorMessage' // импортируем компонент ошибки

// Допустимые домены почты: только .ru, .com, .kz
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(ru|com|kz|org)$/i

// Валидация телефона: международный формат (E.164), 10–15 цифр с кодом страны
const validatePhone = (_: unknown, value: string) => {
	if (!value?.trim()) return Promise.reject(new Error('Введите номер телефона'))
	const digitsOnly = value.replace(/\D/g, '')
	if (digitsOnly.length < 10 || digitsOnly.length > 15) {
		return Promise.reject(new Error('Номер должен содержать от 10 до 15 цифр (с кодом страны)'))
	}
	if (!/^\+?[1-9]\d{9,14}$/.test(digitsOnly)) {
		return Promise.reject(new Error('Неверный формат. Пример: +7 999 123-45-67 или +1 234 567 8900'))
	}
	return Promise.resolve()
}

const Register: React.FC = () => {
	const navigate = useNavigate()
	const dispatch = useAppDispatch()
	const { post } = useAxios()
	const [errorMessage, setErrorMessage] = useState('')

	const onFinish = async (values: any) => {
		try {
			const data = await post('/auth/register', values, {
				withCredentials: true,
			})
			const userData = data.user
			const accessToken = data.accessToken
			const refreshToken = data.refreshToken
			localStorage.setItem('accessToken', accessToken)
			localStorage.setItem('refreshToken', refreshToken)
			dispatch(setUser(userData))
			navigate('/')
		} catch (error) {
			console.error('Ошибка при регистрации:', error)
			const message =
				error && typeof error === 'object' && 'response' in error && error.response && typeof error.response === 'object' && 'data' in error.response
					? String((error.response as { data?: unknown }).data)
					: error instanceof Error
						? error.message
						: 'Неизвестная ошибка'
			setErrorMessage('Ошибка при регистрации: ' + message)
		}
	}

	const onFinishFailed = (errorInfo: any) => {
		console.log('Failed:', errorInfo)
	}

	return (
		<div className='register-form'>
			<Form
				name='register'
				labelCol={{ span: 8 }}
				wrapperCol={{ span: 16 }}
				initialValues={{ remember: true }}
				onFinish={onFinish}
				onFinishFailed={onFinishFailed}
				autoComplete='off'
			>
				<Form.Item
					label='Email'
					name='email'
					rules={[
						{ required: true, message: 'Введите ваш email!' },
						{
							pattern: EMAIL_REGEX,
							message: 'Допустимы только почты с доменами .ru, .com или .kz (например: user@example.ru)',
						},
					]}
				>
					<Input type='email' placeholder='user@example.ru' />
				</Form.Item>

				<Form.Item
					label='Пароль'
					name='password'
					rules={[{ required: true, message: 'Введите ваш пароль!' }]}
				>
					<Input.Password />
				</Form.Item>

				<Form.Item
					label='Имя'
					name='name'
					rules={[{ required: true, message: 'Введите ваше имя!' }]}
				>
					<Input />
				</Form.Item>

				<Form.Item
					label='Фамилия'
					name='surname'
					rules={[{ required: true, message: 'Введите вашу фамилию!' }]}
				>
					<Input />
				</Form.Item>

				<Form.Item
					label='Телефон'
					name='phone'
					rules={[
						{ required: true, message: 'Поле не может быть пустым' },
						{ validator: validatePhone },
					]}
				>
					<Input placeholder='+7 999 123-45-67' />
				</Form.Item>

				<Form.Item wrapperCol={{ offset: 8, span: 16 }}>
					<Button type='primary' htmlType='submit'>
						Регистрация
					</Button>
				</Form.Item>
			</Form>
			<ErrorMessage message={errorMessage} />
		</div>
	)
}

export default Register
