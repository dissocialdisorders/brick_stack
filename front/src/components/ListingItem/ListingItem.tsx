import React, { useState } from 'react'
import { Card, Button, Modal, Tag } from 'antd'
import { Listing } from '../../types'
import { useNavigate } from 'react-router-dom'
import { HeartOutlined, HeartFilled } from '@ant-design/icons'
import MessageSender from '../MessageSender/MessageSender'
import './ListingItem.css'

interface ListingItemProps {
	listing: Listing
	onClick: () => void
	isFavorite: boolean
	onFavoriteToggle: (listingId: number) => void
}

const ListingItem: React.FC<ListingItemProps> = ({
	listing,
	onClick,
	isFavorite,
	onFavoriteToggle,
}) => {
	const navigate = useNavigate()
	const [isModalVisible, setIsModalVisible] = useState(false)

	const showModal = () => {
		setIsModalVisible(true)
	}

	const handleCancel = () => {
		setIsModalVisible(false)
	}

	const imageSrcs =
		listing.photos && listing.photos.length > 0
			? listing.photos.slice(0, 3)
			: ['/images/placeholder.jpg']

	const getListingTypeBadge = () => {
		if (listing.listing_type === 'material') {
			return <Tag color="blue">Материал</Tag>
		} else if (listing.listing_type === 'service') {
			return <Tag color="green">Услуга</Tag>
		}
		return null
	}

	const getListingSubtitle = () => {
		if (listing.listing_type === 'material') {
			const parts = []
			if (listing.material_category) parts.push(listing.material_category)
			if (listing.manufacturer) parts.push(listing.manufacturer)
			if (listing.quantity && listing.unit_abbreviation) {
				parts.push(`${listing.quantity} ${listing.unit_abbreviation}`)
			}
			if (listing.condition) parts.push(listing.condition)
			return parts.join(' • ')
		} else if (listing.listing_type === 'service') {
			const parts = []
			if (listing.service_category) parts.push(listing.service_category)
			if (listing.experience_years) parts.push(`Опыт: ${listing.experience_years} лет`)
			return parts.join(' • ')
		}
		return ''
	}

	return (
		<Card className='listing-item'>
			<div className='listing-item__header'>
				<div className='listing-item__images' onClick={onClick}>
					<img src={imageSrcs[0]} alt={listing.title} className='listing-item__main-image' />
					<div className='listing-item__small-images'>
						{imageSrcs.slice(1).map((src, index) => (
							<img key={index} src={src} alt={listing.title} />
						))}
					</div>
				</div>
				<div className='listing-item__details' onClick={onClick}>
					<div className='listing-item__title-row'>
						<h3>{listing.title}</h3>
						{getListingTypeBadge()}
					</div>
					<p className='listing-item__subtitle'>{getListingSubtitle()}</p>
					<p className='listing-item__price'>
						<strong>{Number(listing.price).toLocaleString('kk-KZ')} ₸</strong>
					</p>
					{listing.description && (
						<p className='listing-item__description'>{listing.description}</p>
					)}
					{listing.address && (
						<p className='listing-item__address'>📍 {listing.address}</p>
					)}
				</div>
				<div className='listing-item__profile'>
					<div
						className='listing-item__owner'
						onClick={() => navigate(`/profile/${listing.user_id}`)}
					>
						<div className='listing-item__owner-info'>
							<p>
								<strong>
									{listing.user_name} {listing.user_surname}
								</strong>
							</p>
							<p>{listing.user_phone || 'Не указан'}</p>
						</div>
					</div>
					<Button type='primary' onClick={showModal}>
						Написать
					</Button>
				</div>
			</div>
			<div
				className='listing-item__favorite'
				onClick={() => onFavoriteToggle(listing.id)}
			>
				{isFavorite ? (
					<HeartFilled style={{ color: 'red' }} />
				) : (
					<HeartOutlined />
				)}
			</div>
			<Modal
				title='Написать сообщение'
				open={isModalVisible}
				onCancel={handleCancel}
				footer={null}
			>
				<MessageSender receiverId={listing.user_id?.toString() || ''} />
			</Modal>
		</Card>
	)
}

export default ListingItem
