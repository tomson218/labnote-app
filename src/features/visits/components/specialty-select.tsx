import type { UseFormRegisterReturn } from 'react-hook-form'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { specialties, specialtyName } from '@/features/visits/lib/specialties'

type SpecialtySelectProps = {
	registration: UseFormRegisterReturn<'specialty'>
	/** The visit's saved value; free text from before the select existed stays selectable. */
	savedSpecialty: string
}

export function SpecialtySelect({ registration, savedSpecialty }: SpecialtySelectProps) {
	const { text } = useTranslation()
	const isOldFreeText = savedSpecialty !== '' && specialtyName(text, savedSpecialty) === savedSpecialty

	return (
		<NativeSelect id="specialty" className="w-full" {...registration}>
			<NativeSelectOption value="">{text.visits.specialtyPlaceholder}</NativeSelectOption>
			{isOldFreeText && <NativeSelectOption value={savedSpecialty}>{savedSpecialty}</NativeSelectOption>}
			{specialties.map((specialty) => (
				<NativeSelectOption key={specialty} value={specialty}>
					{text.specialties[specialty]}
				</NativeSelectOption>
			))}
		</NativeSelect>
	)
}
