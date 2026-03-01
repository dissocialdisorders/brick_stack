import React from 'react'
import { Select, TimePicker, Space } from 'antd'
import dayjs, { Dayjs } from 'dayjs'
import './WorkScheduleSelector.css'

const { Option } = Select

interface WorkScheduleSelectorProps {
	value?: string
	onChange?: (value: string) => void
}

const WorkScheduleSelector: React.FC<WorkScheduleSelectorProps> = ({ value, onChange }) => {
	const daysOfWeek = [
		{ value: 'Пн', label: 'Понедельник' },
		{ value: 'Вт', label: 'Вторник' },
		{ value: 'Ср', label: 'Среда' },
		{ value: 'Чт', label: 'Четверг' },
		{ value: 'Пт', label: 'Пятница' },
		{ value: 'Сб', label: 'Суббота' },
		{ value: 'Вс', label: 'Воскресенье' },
	]

	const [dayFrom, setDayFrom] = React.useState<string>('')
	const [dayTo, setDayTo] = React.useState<string>('')
	const [timeFrom, setTimeFrom] = React.useState<Dayjs | null>(null)
	const [timeTo, setTimeTo] = React.useState<Dayjs | null>(null)

	// Парсим значение при монтировании или изменении value
	React.useEffect(() => {
		if (value) {
			// Формат: "Пн-Пт 9:00-18:00"
			const match = value.match(/(\w+)-(\w+)\s+(\d{1,2}:\d{2})-(\d{1,2}:\d{2})/)
			if (match) {
				setDayFrom(match[1])
				setDayTo(match[2])
				setTimeFrom(dayjs(match[3], 'HH:mm'))
				setTimeTo(dayjs(match[4], 'HH:mm'))
			}
		}
	}, [value])

	const handleDayFromChange = (value: string) => {
		setDayFrom(value)
		updateSchedule(value, dayTo, timeFrom, timeTo)
	}

	const handleDayToChange = (value: string) => {
		setDayTo(value)
		updateSchedule(dayFrom, value, timeFrom, timeTo)
	}

	const handleTimeFromChange = (time: Dayjs | null) => {
		setTimeFrom(time)
		updateSchedule(dayFrom, dayTo, time, timeTo)
	}

	const handleTimeToChange = (time: Dayjs | null) => {
		setTimeTo(time)
		updateSchedule(dayFrom, dayTo, timeFrom, time)
	}

	const updateSchedule = (fromDay: string, toDay: string, fromTime: Dayjs | null, toTime: Dayjs | null) => {
		if (fromDay && toDay && fromTime && toTime) {
			const schedule = `${fromDay}-${toDay} ${fromTime.format('HH:mm')}-${toTime.format('HH:mm')}`
			onChange?.(schedule)
		} else {
			onChange?.('')
		}
	}

	return (
		<Space direction='vertical' size='small' style={{ width: '100%' }}>
			<Space>
				<Select
					placeholder='День от'
					value={dayFrom || undefined}
					onChange={handleDayFromChange}
					style={{ width: 120 }}
					allowClear
				>
					{daysOfWeek.map(day => (
						<Option key={day.value} value={day.value}>
							{day.label}
						</Option>
					))}
				</Select>
				<span>-</span>
				<Select
					placeholder='День до'
					value={dayTo || undefined}
					onChange={handleDayToChange}
					style={{ width: 120 }}
					allowClear
				>
					{daysOfWeek.map(day => (
						<Option key={day.value} value={day.value}>
							{day.label}
						</Option>
					))}
				</Select>
			</Space>
			<Space>
				<TimePicker
					placeholder='Время от'
					value={timeFrom}
					onChange={handleTimeFromChange}
					format='HH:mm'
					style={{ width: 120 }}
				/>
				<span>-</span>
				<TimePicker
					placeholder='Время до'
					value={timeTo}
					onChange={handleTimeToChange}
					format='HH:mm'
					style={{ width: 120 }}
				/>
			</Space>
		</Space>
	)
}

export default WorkScheduleSelector
