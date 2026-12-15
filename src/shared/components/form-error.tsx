import { useTranslation } from '@/features/language/hooks/use-translation'
import { translateError } from '@/features/language/lib/translate-error'

type FormErrorProps = {
	/** An error code from a zod schema or `setError('root', …)`, e.g. `doctorRequired`. */
	code?: string
}

export function FormError({ code }: FormErrorProps) {
	const { text } = useTranslation()
	return (
		Boolean(code) && (
			<p role="alert" className="field-error">
				{translateError(text, code ?? '')}
			</p>
		)
	)
}
