import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Form, Input, Button, Select, Upload, notification, Radio, InputNumber, Modal, DatePicker } from 'antd'
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons'
import dayjs, { Dayjs } from 'dayjs'
import './EditListing.css'
import useAxios from '../../AxiosHook/useAxios'
import withErrorBoundary from '../../components/Hoc/withErrorBoundary'
import { Listing } from '../../types'
import WorkScheduleSelector from '../../components/WorkScheduleSelector/WorkScheduleSelector'

const { TextArea } = Input
const { Option } = Select

const EditListing: React.FC = () => {
	const { id } = useParams<{ id: string }>()
	const navigate = useNavigate()
	const [form] = Form.useForm()
	const [fileList, setFileList] = useState<any[]>([])
	const [listing, setListing] = useState<Listing | null>(null)
	const [listingType, setListingType] = useState<number>(1)
	const { post, get, put, del } = useAxios()

	// Справочные данные
	const [materialCategories, setMaterialCategories] = useState<any[]>([])
	const [serviceCategories, setServiceCategories] = useState<any[]>([])
	const [materialTypes, setMaterialTypes] = useState<any[]>([])
	const [serviceTypes, setServiceTypes] = useState<any[]>([])
	const [manufacturers, setManufacturers] = useState<any[]>([])
	const [conditions, setConditions] = useState<any[]>([])
	const [deliveryTypes, setDeliveryTypes] = useState<any[]>([])
	const [units, setUnits] = useState<any[]>([])
	const [regions, setRegions] = useState<any[]>([])
	const [colors, setColors] = useState<any[]>([])

	useEffect(() => {
		loadReferenceData()
		if (id) {
			loadListing()
		}
	}, [id])

	useEffect(() => {
		if (listing) {
			setListingType(listing.listing_type_id)
			// Загружаем типы материалов/услуг если есть категория
			if (listing.material_category_id) {
				loadMaterialTypes(listing.material_category_id)
			}
			if (listing.service_category_id) {
				loadServiceTypes(listing.service_category_id)
			}
		}
	}, [listing])

	useEffect(() => {
		const materialCategoryId = form.getFieldValue('material_category_id')
		if (materialCategoryId) {
			loadMaterialTypes(materialCategoryId)
		}
	}, [form.getFieldValue('material_category_id')])

	useEffect(() => {
		const serviceCategoryId = form.getFieldValue('service_category_id')
		if (serviceCategoryId) {
			loadServiceTypes(serviceCategoryId)
		}
	}, [form.getFieldValue('service_category_id')])

	const loadReferenceData = async () => {
		try {
			const [
				materialCats,
				serviceCats,
				manufs,
				conds,
				delTypes,
				unitsData,
				regs,
				colorsData,
			] = await Promise.all([
				get('/categories/materials'),
				get('/categories/services'),
				get('/manufacturers'),
				get('/conditions'),
				get('/delivery-types'),
				get('/units'),
				get('/regions/top-level'),
				get('/colors').catch(() => []),
			])
			setMaterialCategories(materialCats)
			setServiceCategories(serviceCats)
			setManufacturers(manufs)
			setConditions(conds)
			setDeliveryTypes(delTypes)
			setUnits(unitsData)
			setRegions(regs)
			setColors(colorsData || [])
		} catch (error) {
			console.error('Ошибка при загрузке справочников:', error)
		}
	}

	const loadListing = async () => {
		try {
			const accessToken = localStorage.getItem('accessToken')
			if (!accessToken) {
				navigate('/login')
				return
			}

			const data = await get(`/listings/${id}/edit`, {
				headers: {
					Authorization: `Bearer ${accessToken}`,
				},
			})

			setListing(data)
			setListingType(data.listing_type_id)

			// Преобразуем photos в формат для Upload
			if (data.photos && data.photos.length > 0) {
				const photos = data.photos.map((photo: string, index: number) => ({
					uid: `-${index}`,
					name: `photo-${index}.jpg`,
					status: 'done',
					url: photo,
					originFileObj: null,
				}))
				setFileList(photos)
			}

			// Заполняем форму
			form.setFieldsValue({
				title: data.title,
				description: data.description || '',
				price: data.price,
				address: data.address || '',
				region_id: data.region_id || null,
				material_category_id: data.material_category_id || null,
				material_type_id: data.material_type_id || null,
				manufacturer_id: data.manufacturer_id || null,
				quantity: data.quantity || null,
				unit_id: data.unit_id || null,
				color_id: data.color_id || null,
				condition_id: data.condition_id || null,
				delivery_type_id: data.delivery_type_id || null,
				warranty_period: data.warranty_period || null,
				// article не редактируется, генерируется автоматически
				certificate: data.certificate || '',
				production_date: data.production_date ? dayjs(data.production_date, 'YYYY-MM-DD') : null,
				service_category_id: data.service_category_id || null,
				service_type_id: data.service_type_id || null,
				service_area: data.service_area || '',
				work_schedule: data.work_schedule || '',
				price_per_unit: data.price_per_unit || null,
				experience_years: data.experience_years || null,
			})
		} catch (error: any) {
			console.error('Ошибка при загрузке объявления:', error)
			if (error.response?.status === 403) {
				notification.error({
					message: 'Ошибка доступа',
					description: 'У вас нет прав на редактирование этого объявления',
				})
				navigate('/')
			} else {
				notification.error({
					message: 'Ошибка',
					description: 'Не удалось загрузить объявление',
				})
			}
		}
	}

	const loadMaterialTypes = async (categoryId: number) => {
		try {
			const types = await get(`/categories/materials/${categoryId}/types`)
			setMaterialTypes(types)
		} catch (error) {
			console.error('Ошибка при загрузке типов материалов:', error)
		}
	}

	const loadServiceTypes = async (categoryId: number) => {
		try {
			const types = await get(`/categories/services/${categoryId}/types`)
			setServiceTypes(types)
		} catch (error) {
			console.error('Ошибка при загрузке типов услуг:', error)
		}
	}

	const handleFileChange = ({ fileList }: any) => {
		setFileList(fileList)
	}

	const handleListingTypeChange = (e: any) => {
		const newType = e.target.value
		setListingType(newType)
		// Синхронизируем форму с состоянием
		form.setFieldsValue({ listing_type: newType })
		// Сбрасываем специфичные поля при смене типа
		if (newType === 1) {
			form.setFieldsValue({
				service_category_id: null,
				service_type_id: null,
				service_area: '',
				work_schedule: '',
				price_per_unit: null,
				experience_years: null,
			})
		} else {
			form.setFieldsValue({
				material_category_id: null,
				material_type_id: null,
				manufacturer_id: null,
				quantity: null,
				unit_id: null,
				color_id: null,
				condition_id: null,
				delivery_type_id: null,
				warranty_period: null,
				article: '',
				certificate: '',
				production_date: null,
			})
		}
	}

	const handleSubmit = async (values: any) => {
		try {
			// Обрабатываем фотографии
			const existingPhotos = fileList
				.filter(file => file.url && !file.originFileObj)
				.map(file => file.url)
			const newPhotos = await Promise.all(
				fileList
					.filter(file => file.originFileObj)
					.map(file => {
						return new Promise<string>((resolve, reject) => {
							const reader = new FileReader()
							reader.readAsDataURL(file.originFileObj)
							reader.onload = () => resolve(reader.result as string)
							reader.onerror = error => reject(error)
						})
					})
			)
			const photos = [...existingPhotos, ...newPhotos]

			const requestData = {
				listing_type_id: listingType,
				title: values.title,
				description: values.description || '',
				price: values.price,
				address: values.address || '',
				region_id: values.region_id || null,
				photos,
				// Поля для материалов
				...(listingType === 1 && {
					material_category_id: values.material_category_id,
					material_type_id: values.material_type_id || null,
					manufacturer_id: values.manufacturer_id || null,
					quantity: values.quantity || null,
					unit_id: values.unit_id || null,
					color_id: values.color_id || null,
					condition_id: values.condition_id || null,
					delivery_type_id: values.delivery_type_id || null,
					warranty_period: values.warranty_period || null,
					// article не изменяется при редактировании
					certificate: values.certificate || '',
					production_date: values.production_date 
						? (dayjs.isDayjs(values.production_date) 
							? values.production_date.format('YYYY-MM-DD') 
							: dayjs(values.production_date).format('YYYY-MM-DD'))
						: null,
				}),
				// Поля для услуг
				...(listingType === 2 && {
					service_category_id: values.service_category_id,
					service_type_id: values.service_type_id || null,
					service_area: values.service_area || '',
					work_schedule: values.work_schedule || '',
					price_per_unit: values.price_per_unit || null,
					experience_years: values.experience_years || null,
				}),
			}

			const accessToken = localStorage.getItem('accessToken')
			if (accessToken) {
				await put(`/listings/${id}`, requestData, {
					headers: {
						Authorization: `Bearer ${accessToken}`,
					},
				})
				notification.success({
					message: 'Успех',
					description: 'Объявление успешно обновлено',
				})
				navigate(`/listing/${id}`)
			} else {
				navigate('/login')
			}
		} catch (error: any) {
			console.error('Ошибка при обновлении объявления:', error)
			notification.error({
				message: 'Ошибка',
				description: error.response?.data || error.message || 'Произошла ошибка при обновлении объявления',
			})
		}
	}

	const handleDelete = () => {
		Modal.confirm({
			title: 'Удалить объявление?',
			content: 'Вы уверены, что хотите удалить это объявление? Это действие нельзя отменить.',
			okText: 'Удалить',
			okType: 'danger',
			cancelText: 'Отмена',
			onOk: async () => {
				try {
					const accessToken = localStorage.getItem('accessToken')
					if (!accessToken) {
						navigate('/login')
						return
					}

					await del(`/listings/${id}`, {
						headers: {
							Authorization: `Bearer ${accessToken}`,
						},
					})

					notification.success({
						message: 'Успех',
						description: 'Объявление успешно удалено',
					})
					navigate('/')
				} catch (error: any) {
					console.error('Ошибка при удалении объявления:', error)
					notification.error({
						message: 'Ошибка',
						description: error.response?.data || error.message || 'Произошла ошибка при удалении объявления',
					})
				}
			},
		})
	}

	if (!listing) {
		return <div className='edit-listing__loading'>Загрузка...</div>
	}

	return (
		<div className='edit-listing'>
			<div className='edit-listing__header'>
				<h1>Редактировать объявление</h1>
				<Button danger icon={<DeleteOutlined />} onClick={handleDelete}>
					Удалить объявление
				</Button>
			</div>
			<Form form={form} layout='vertical' onFinish={handleSubmit}>
				{/* Выбор типа объявления */}
				<Form.Item
					label='Тип объявления'
					rules={[{ required: true, message: 'Выберите тип объявления' }]}
				>
					<Radio.Group value={listingType} onChange={handleListingTypeChange}>
						<Radio value={1}>Материал</Radio>
						<Radio value={2}>Услуга</Radio>
					</Radio.Group>
				</Form.Item>

				{/* Общие поля */}
				<Form.Item
					label='Заголовок'
					name='title'
					rules={[{ required: true, message: 'Заголовок обязателен' }]}
				>
					<Input placeholder='Введите заголовок объявления' />
				</Form.Item>

				<Form.Item label='Описание' name='description'>
					<TextArea rows={4} placeholder='Опишите объявление подробнее' />
				</Form.Item>

				<Form.Item
					label='Цена, ₸'
					name='price'
					rules={[
						{ required: true, message: 'Цена обязательна' },
						{ type: 'number', min: 0, message: 'Цена должна быть положительным числом' },
					]}
				>
					<InputNumber
						style={{ width: '100%' }}
						placeholder='Введите цену'
						min={0}
						formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}
						parser={value => value!.replace(/\s?/g, '')}
					/>
				</Form.Item>

				<Form.Item label='Адрес' name='address'>
					<Input placeholder='Введите адрес' />
				</Form.Item>

				<Form.Item label='Регион' name='region_id'>
					<Select placeholder='Выберите регион' allowClear>
						{regions.map(region => (
							<Option key={region.id} value={region.id}>
								{region.name}
							</Option>
						))}
					</Select>
				</Form.Item>

				{/* Поля для материалов */}
				{listingType === 1 && (
					<>
						<Form.Item
							label='Категория материала'
							name='material_category_id'
							rules={[{ required: true, message: 'Категория обязательна' }]}
						>
							<Select
								placeholder='Выберите категорию материала'
								onChange={value => {
									form.setFieldsValue({ material_category_id: value })
									if (value) {
										loadMaterialTypes(value)
									}
								}}
							>
								{materialCategories.map(cat => (
									<Option key={cat.id} value={cat.id}>
										{cat.name}
									</Option>
								))}
							</Select>
						</Form.Item>

						<Form.Item label='Тип материала' name='material_type_id'>
							<Select placeholder='Выберите тип материала' disabled={materialTypes.length === 0}>
								{materialTypes.map(type => (
									<Option key={type.id} value={type.id}>
										{type.name}
									</Option>
								))}
							</Select>
						</Form.Item>

						<Form.Item label='Производитель' name='manufacturer_id'>
							<Select placeholder='Выберите производителя' allowClear>
								{manufacturers.map(man => (
									<Option key={man.id} value={man.id}>
										{man.name}
									</Option>
								))}
							</Select>
						</Form.Item>

						<Form.Item label='Количество' name='quantity'>
							<InputNumber
								style={{ width: '100%' }}
								placeholder='Введите количество'
								min={0}
							/>
						</Form.Item>

						<Form.Item label='Единица измерения' name='unit_id'>
							<Select placeholder='Выберите единицу измерения' allowClear>
								{units.map(unit => (
									<Option key={unit.id} value={unit.id}>
										{unit.name} ({unit.abbreviation})
									</Option>
								))}
							</Select>
						</Form.Item>

						<Form.Item label='Цвет' name='color_id'>
							<Select placeholder='Выберите цвет' allowClear>
								{colors.map(color => (
									<Option key={color.id} value={color.id}>
										{color.name}
									</Option>
								))}
							</Select>
						</Form.Item>

						<Form.Item label='Состояние' name='condition_id'>
							<Select placeholder='Выберите состояние' allowClear>
								{conditions.map(cond => (
									<Option key={cond.id} value={cond.id}>
										{cond.name}
									</Option>
								))}
							</Select>
						</Form.Item>

						<Form.Item label='Тип доставки' name='delivery_type_id'>
							<Select placeholder='Выберите тип доставки' allowClear>
								{deliveryTypes.map(dt => (
									<Option key={dt.id} value={dt.id}>
										{dt.name}
									</Option>
								))}
							</Select>
						</Form.Item>

						<Form.Item label='Гарантийный срок (месяцев)' name='warranty_period'>
							<InputNumber
								style={{ width: '100%' }}
								placeholder='Введите гарантийный срок'
								min={0}
							/>
						</Form.Item>

						<Form.Item label='Сертификат' name='certificate'>
							<Input placeholder='Введите информацию о сертификате' />
						</Form.Item>

						<Form.Item label='Дата производства' name='production_date'>
							<DatePicker
								style={{ width: '100%' }}
								format='YYYY-MM-DD'
								placeholder='Выберите дату производства'
							/>
						</Form.Item>
					</>
				)}

				{/* Поля для услуг */}
				{listingType === 2 && (
					<>
						<Form.Item
							label='Категория услуги'
							name='service_category_id'
							rules={[{ required: true, message: 'Категория обязательна' }]}
						>
							<Select
								placeholder='Выберите категорию услуги'
								onChange={value => {
									form.setFieldsValue({ service_category_id: value })
									if (value) {
										loadServiceTypes(value)
									}
								}}
							>
								{serviceCategories.map(cat => (
									<Option key={cat.id} value={cat.id}>
										{cat.name}
									</Option>
								))}
							</Select>
						</Form.Item>

						<Form.Item label='Тип услуги' name='service_type_id'>
							<Select placeholder='Выберите тип услуги' disabled={serviceTypes.length === 0}>
								{serviceTypes.map(type => (
									<Option key={type.id} value={type.id}>
										{type.name}
									</Option>
								))}
							</Select>
						</Form.Item>

						<Form.Item label='Зона обслуживания' name='service_area'>
							<Input placeholder='Введите зону обслуживания' />
						</Form.Item>

						<Form.Item label='График работы' name='work_schedule'>
							<WorkScheduleSelector />
						</Form.Item>

						<Form.Item label='Цена за единицу, ₸' name='price_per_unit'>
							<InputNumber
								style={{ width: '100%' }}
								placeholder='Введите цену за единицу'
								min={0}
								formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}
								parser={value => value!.replace(/\s?/g, '')}
							/>
						</Form.Item>

						<Form.Item label='Опыт работы (лет)' name='experience_years'>
							<InputNumber
								style={{ width: '100%' }}
								placeholder='Введите опыт работы'
								min={0}
							/>
						</Form.Item>
					</>
				)}

				<Form.Item
					label='Фотографии'
					name='photos'
				>
					<Upload
						listType='picture-card'
						fileList={fileList}
						onChange={handleFileChange}
						beforeUpload={() => false}
						accept='image/*'
					>
						{fileList.length >= 10 ? null : (
							<div>
								<PlusOutlined />
								<div style={{ marginTop: 8 }}>Загрузить</div>
							</div>
						)}
					</Upload>
				</Form.Item>

				<Form.Item>
					<Button type='primary' htmlType='submit' size='large'>
						Сохранить изменения
					</Button>
				</Form.Item>
			</Form>
		</div>
	)
}

export default withErrorBoundary(EditListing)
