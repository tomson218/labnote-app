import { Button } from '@/shared/ui/button'

type SubmitButtonProps = {
	isSubmitting: boolean
	label: string
	/** Shown while the form is being sent, e.g. "Saving…". */
	busyLabel: string
}

/** A form's submit button: disabled, with the busy label, while the form is being sent. */
export function SubmitButton({ isSubmitting, label, busyLabel }: SubmitButtonProps) {
	return (
		<Button type="submit" size="lg" disabled={isSubmitting}>
			{isSubmitting ? busyLabel : label}
		</Button>
	)
}
