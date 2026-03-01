import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { RootState } from '../../store'
import MessageSender from '../../components/MessageSender/MessageSender'
import { HeartOutlined, HeartFilled, Tag } from '@ant-design/icons'
import './ListingDetail.css'
import ListingImageSlider from '../../components/ListingImageSlider/ListingImageSlider'
import { Button, Tag as AntTag } from 'antd'
import useAxios from '../../AxiosHook/useAxios'
import withErrorBoundary from '../../components/Hoc/withErrorBoundary'
import { Listing } from '../../types'

const ListingDetail: React.FC = () => {
	const { id } = useParams<{ id: string }>()
	const navigate = useNavigate()
	const [listing, setListing] = useState<Listing | null>(null)
	const [isFavorite, setIsFavorite] = useState<boolean>(false)
	const currentUser = useSelector((state: RootState) => state.user.user)
	const { get, post, del } = useAxios()

	const fetchListing = async () => {
		try {
			const accessToken = localStorage.getItem('accessToken')
			const headers = accessToken
				? {
						headers: {
							Authorization: `Bearer ${accessToken}`,
						},
				  }
				: {}

			const listingData = await get(`/listings/${id}`, headers)
			setListing(listingData)

			if (accessToken) {
				// Добавляем в историю просмотров
				await post(
					'/view-history/add',
					{ listingId: id },
					{
						headers: {
							Authorization: `Bearer ${accessToken}`,
						},
					}
				)

				// Проверяем, в избранном ли объявление
				const favoritesData = await get('/favorites/user', {
					headers: {
						Authorization: `Bearer ${accessToken}`,
					},
				})

				const favoriteListings = favoritesData.map((favorite: any) => favorite.id)
				setIsFavorite(favoriteListings.includes(parseInt(id || '0')))
			}
		} catch (error) {
			console.error('Ошибка при получении данных:', error)
		}
	}

	const handleDelete = async (listingId: number) => {
		try {
			const accessToken = localStorage.getItem('accessToken')
			if (!accessToken) {
				throw new Error('Нет токена доступа')
			}

			await del(`/listings/${listingId}`, {
				headers: {
					Authorization: `Bearer ${accessToken}`,
				},
			})

			navigate('/')
		} catch (error) {
			console.error('Ошибка при удалении объявления:', error)
		}
	}

	const toggleFavorite = async () => {
		try {
			const accessToken = localStorage.getItem('accessToken')
			if (!accessToken) {
				navigate('/login')
				return
			}

			if (isFavorite) {
				await post(
					'/favorites/remove',
					{ listingId: id },
					{
						headers: {
							Authorization: `Bearer ${accessToken}`,
						},
					}
				)
				setIsFavorite(false)
			} else {
				await post(
					'/favorites/add',
					{ listingId: id },
					{
						headers: {
							Authorization: `Bearer ${accessToken}`,
						},
					}
				)
				setIsFavorite(true)
			}
		} catch (error) {
			console.error('Ошибка при изменении избранного:', error)
		}
	}

	useEffect(() => {
		fetchListing()
	}, [id])

	if (!listing) {
		return <div className='listing-detail__loading'>Загрузка...</div>
	}

	const isOwner = currentUser?.id === listing.user_id
	const isMaterial = listing.listing_type_id === 1

	return (
		<div className='listing-detail'>
			<div className='listing-detail__left'>
				<ListingImageSlider photos={listing.photos || []} />
				<div className='listing-detail__info'>
					<div className='listing-detail__header'>
						<h1>{listing.title}</h1>
						<AntTag color={isMaterial ? 'blue' : 'green'}>
							{isMaterial ? 'Материал' : 'Услуга'}
						</AntTag>
					</div>
					<h2 className='listing-detail__price'>{listing.price.toLocaleString('kk-KZ')} ₸</h2>
				</div>

				{/* Характеристики для материалов */}
				{isMaterial && (
					<div className='listing-detail__characteristics'>
						<h3>Характеристики материала</h3>
						<ul>
							{listing.material_category && (
								<li>
									<strong>Категория:</strong> {listing.material_category}
								</li>
							)}
							{listing.material_type && (
								<li>
									<strong>Тип материала:</strong> {listing.material_type}
								</li>
							)}
							{listing.manufacturer && (
								<li>
									<strong>Производитель:</strong> {listing.manufacturer}
								</li>
							)}
							{listing.quantity !== undefined && listing.quantity !== null && (
								<li>
									<strong>Количество:</strong> {listing.quantity}{' '}
									{listing.unit_name || listing.unit_abbreviation || ''}
								</li>
							)}
							{listing.color && (
								<li>
									<strong>Цвет:</strong> {listing.color}
								</li>
							)}
							{listing.condition && (
								<li>
									<strong>Состояние:</strong> {listing.condition}
								</li>
							)}
							{listing.delivery_type && (
								<li>
									<strong>Тип доставки:</strong> {listing.delivery_type}
								</li>
							)}
							{listing.warranty_period !== undefined && listing.warranty_period !== null && (
								<li>
									<strong>Гарантийный срок:</strong> {listing.warranty_period} месяцев
								</li>
							)}
							{listing.article && (
								<li>
									<strong>Артикул:</strong> {listing.article}
								</li>
							)}
							{listing.certificate && (
								<li>
									<strong>Сертификат:</strong> {listing.certificate}
								</li>
							)}
							{listing.production_date && (
								<li>
									<strong>Дата производства:</strong> {listing.production_date}
								</li>
							)}
						</ul>
					</div>
				)}

				{/* Характеристики для услуг */}
				{!isMaterial && (
					<div className='listing-detail__characteristics'>
						<h3>Характеристики услуги</h3>
						<ul>
							{listing.service_category && (
								<li>
									<strong>Категория:</strong> {listing.service_category}
								</li>
							)}
							{listing.service_type && (
								<li>
									<strong>Тип услуги:</strong> {listing.service_type}
								</li>
							)}
							{listing.service_area && (
								<li>
									<strong>Зона обслуживания:</strong> {listing.service_area}
								</li>
							)}
							{listing.work_schedule && (
								<li>
									<strong>График работы:</strong> {listing.work_schedule}
								</li>
							)}
							{listing.price_per_unit !== undefined && listing.price_per_unit !== null && (
								<li>
									<strong>Цена за единицу:</strong> {listing.price_per_unit.toLocaleString('kk-KZ')} ₸
								</li>
							)}
							{listing.experience_years !== undefined && listing.experience_years !== null && (
								<li>
									<strong>Опыт работы:</strong> {listing.experience_years} лет
								</li>
							)}
						</ul>
					</div>
				)}

				{/* Общие характеристики */}
				{listing.region && (
					<div className='listing-detail__location'>
						<h3>Регион</h3>
						<p>{listing.region}</p>
					</div>
				)}
				{listing.address && (
					<div className='listing-detail__location'>
						<h3>Адрес</h3>
						<p>{listing.address}</p>
					</div>
				)}
				{listing.description && (
					<div className='listing-detail__description'>
						<h3>Описание</h3>
						<p>{listing.description}</p>
					</div>
				)}
			</div>
			<div className='listing-detail__right'>
				{isOwner ? (
					<div>
						<h3>Это ваше объявление</h3>
						<div className='listing-item__actions'>
							<Button
								type='primary'
								onClick={() => navigate(`/edit-listing/${listing.id}`)}
							>
								Редактировать
							</Button>
							<Button danger onClick={() => handleDelete(listing.id)}>
								Удалить
							</Button>
						</div>
					</div>
				) : (
					<>
						<div
							className='listing-detail__owner'
							onClick={() => navigate(`/profile/${listing.user_id}`)}
						>
							<h3>Владелец объявления</h3>
							<p>
								<strong>Имя:</strong>{' '}
								{listing.user_name && listing.user_surname
									? `${listing.user_name} ${listing.user_surname}`
									: 'Не указано'}
							</p>
							<p>
								<strong>Телефон:</strong> {listing.user_phone || 'Не указан'}
							</p>
						</div>
						<div className='listing-detail__actions'>
							<div className='listing-detail__favorite' onClick={toggleFavorite}>
								{isFavorite ? (
									<HeartFilled style={{ color: 'red', fontSize: '24px' }} />
								) : (
									<HeartOutlined style={{ fontSize: '24px' }} />
								)}
							</div>
							<MessageSender receiverId={listing.user_id?.toString() || ''} />
						</div>
					</>
				)}
			</div>
		</div>
	)
}

export default withErrorBoundary(ListingDetail)
