function readTextField(form: FormData, name: string) {
	return String(form.get(name) ?? '')
}

/** Collects the visit form into the shape the server expects (validated afterwards). */
export function readVisitForm(form: FormData) {
	return {
		visitedAt: new Date(readTextField(form, 'visitedAt')),
		doctor: readTextField(form, 'doctor'),
		specialty: readTextField(form, 'specialty'),
		notes: readTextField(form, 'notes'),
		examinationIds: form.getAll('examinationIds').map(String),
	}
}
