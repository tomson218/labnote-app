import type { UseFormRegisterReturn } from 'react-hook-form'
import { Input } from '@/shared/ui/input'
import { useTranslation } from '@/features/language/hooks/use-translation'

type DoctorInputProps = {
	registration: UseFormRegisterReturn<'doctor'>
	isInvalid: boolean
	/** Doctors from earlier visits, suggested while typing; any other full name can be typed too. */
	doctors: string[]
}

export function DoctorInput({ registration, isInvalid, doctors }: DoctorInputProps) {
	const { text } = useTranslation()

	return (
		<>
			<Input
				id="doctor"
				list="known-doctors"
				maxLength={120}
				autoComplete="off"
				placeholder={text.visits.doctorPlaceholder}
				aria-invalid={isInvalid}
				{...registration}
			/>
			<datalist id="known-doctors">
				{doctors.map((doctor) => (
					<option key={doctor} value={doctor} />
				))}
			</datalist>
		</>
	)
}
