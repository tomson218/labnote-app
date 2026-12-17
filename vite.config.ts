import { cpSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import { defineConfig, type Plugin } from 'vite'

const require = createRequire(import.meta.url)
const OCR_DIR = 'public/ocr'
const OCR_CORES = [
	'tesseract-core-relaxedsimd-lstm.wasm.js',
	'tesseract-core-simd-lstm.wasm.js',
	'tesseract-core-lstm.wasm.js',
]

function packageDir(name: string, from = require) {
	return dirname(from.resolve(`${name}/package.json`))
}

/**
 * Copies the OCR engine (tesseract.js worker, WebAssembly core, Polish model) into public/ocr, so the
 * app serves it itself: no CDN request, and photos of lab reports are read inside the browser.
 */
function ocrAssets(): Plugin {
	return {
		name: 'labnote-ocr-assets',
		// `config`, not `buildStart`: nitro looks for public/ while it is configured, and skips it if missing.
		config() {
			const tesseractDir = packageDir('tesseract.js')
			const coreDir = packageDir('tesseract.js-core', createRequire(join(tesseractDir, 'package.json')))
			const polishDir = packageDir('@tesseract.js-data/pol')
			mkdirSync(join(OCR_DIR, 'lang'), { recursive: true })
			cpSync(join(tesseractDir, 'dist/worker.min.js'), join(OCR_DIR, 'worker.min.js'))
			OCR_CORES.forEach((core) => cpSync(join(coreDir, core), join(OCR_DIR, core)))
			cpSync(join(polishDir, '4.0.0_best_int/pol.traineddata.gz'), join(OCR_DIR, 'lang/pol.traineddata.gz'))
		},
	}
}

export default defineConfig({
	server: { port: 3000 },
	resolve: { tsconfigPaths: true },
	plugins: [ocrAssets(), tailwindcss(), tanstackStart(), nitro(), viteReact()],
})
