import { createFileRoute } from '@tanstack/react-router'
import { respondWithAttachment } from '@/features/attachments/server/attachment-response'

type HandlerArgs = { request: Request; params: { id: string } }

function handleAttachmentRequest({ request, params }: HandlerArgs) {
	const isDownload = new URL(request.url).searchParams.has('download')
	return respondWithAttachment({ id: params.id, isDownload })
}

/** One attachment's image, only for its owner. `?download=1` saves it instead of showing it. */
export const Route = createFileRoute('/api/attachments/$id')({
	server: { handlers: { GET: handleAttachmentRequest } },
})
