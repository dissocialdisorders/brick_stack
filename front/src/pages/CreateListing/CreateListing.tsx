import React, { useState, useEffect } from 'react'
import { Form, Input, Button, Select, Upload, notification, Radio, InputNumber, DatePicker } from 'antd'
import { useNavigate } from 'react-router-dom'
import { PlusOutlined } from '@ant-design/icons'
import dayjs, { Dayjs } from 'dayjs'
import './CreateListing.css'
import useAxios from '../../AxiosHook/useAxios'
import withErrorBoundary from '../../components/Hoc/withErrorBoundary'
import WorkScheduleSelector from '../../components/WorkScheduleSelector/WorkScheduleSelector'

const { TextArea } = Input
const { Option } = Select

const CreateListing: React.FC = () => {
	const [form] = Form.useForm()
	const navigate = useNavigate()
	const [fileList, setFileList] = useState<any[]>([])
	const [listingType, setListingType] = useState<number>(1) // 1=material, 2=service
	const { post, get } = useAxios()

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
	}, [])

	useEffect(() => {
		const materialCategoryId = form.getFieldValue('material_category_id')
		if (materialCategoryId) {
			loadMaterialTypes(materialCategoryId)
		} else {
			setMaterialTypes([])
		}
	}, [form.getFieldValue('material_category_id')])

	useEffect(() => {
		const serviceCategoryId = form.getFieldValue('service_category_id')
		if (serviceCategoryId) {
			loadServiceTypes(serviceCategoryId)
		} else {
			setServiceTypes([])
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
				get('/colors').catch(() => []), // Если endpoint не существует, возвращаем пустой массив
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

	const loadMaterialTypes = async (categoryId: number) => {
		try {
			const types = await get(`/categories/materials/${categoryId}/types`)
			setMaterialTypes(types)
			form.setFieldsValue({ material_type_id: undefined }) // Сбрасываем тип при смене категории
		} catch (error) {
			console.error('Ошибка при загрузке типов материалов:', error)
		}
	}

	const loadServiceTypes = async (categoryId: number) => {
		try {
			const types = await get(`/categories/services/${categoryId}/types`)
			setServiceTypes(types)
			form.setFieldsValue({ service_type_id: undefined }) // Сбрасываем тип при смене категории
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
		// Сбрасываем форму при смене типа, но сохраняем тип объявления
		form.resetFields()
		form.setFieldsValue({ listing_type: newType })
		setFileList([])
	}

	const handleSubmit = async (values: any) => {
		try {
			const photos = await Promise.all(
				fileList.map(file => {
					return new Promise<string>((resolve, reject) => {
						const reader = new FileReader()
						reader.readAsDataURL(file.originFileObj)
						reader.onload = () => resolve(reader.result as string)
						reader.onerror = error => reject(error)
					})
				})
			)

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
					// article не передается, генерируется автоматически на бэкенде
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
				const data = await post('/listings', requestData, {
					headers: {
						Authorization: `Bearer ${accessToken}`,
					},
				})
				const { id } = data
				if (id) {
					notification.success({
						message: 'Успех',
						description: 'Объявление успешно создано',
					})
					navigate(`/listing/${id}`)
				} else {
					notification.error({
						message: 'Ошибка',
						description: 'Не удалось получить ID созданного объявления',
					})
				}
			} else {
				navigate('/login')
			}
		} catch (error: any) {
			console.error('Ошибка при создании объявления:', error)
			notification.error({
				message: 'Ошибка',
				description: error.response?.data || error.message || 'Произошла ошибка при создании объявления',
			})
		}
	}

	return (
		<div className='create-listing'>
			<h1>Разместить объявление</h1>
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
						Разместить объявление
					</Button>
				</Form.Item>
			</Form>
		</div>
	)
}

export default withErrorBoundary(CreateListing)
