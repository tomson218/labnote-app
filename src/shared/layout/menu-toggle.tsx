import { Menu, X } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { useTranslation } from '@/features/language/hooks/use-translation'

type MenuToggleProps = {
	isOpen: boolean
	/** Id of the element the button shows and hides. */
	controls: string
	onToggle: () => void
}

/** The hamburger button. Hidden from the `xl` breakpoint, where the whole header fits. */
export function MenuToggle({ isOpen, controls, onToggle }: MenuToggleProps) {
	const { text } = useTranslation()
	return (
		<Button
			type="button"
			variant="ghost"
			size="icon"
			className="xl:hidden"
			aria-expanded={isOpen}
			aria-controls={controls}
			aria-label={isOpen ? text.nav.closeMenu : text.nav.openMenu}
			onClick={onToggle}
		>
			{isOpen ? <X /> : <Menu />}
		</Button>
	)
}
