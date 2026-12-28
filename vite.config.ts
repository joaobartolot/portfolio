import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { qrcode } from 'vite-plugin-qrcode'
import svgr from 'vite-plugin-svgr'

// Vercel Dev applies the production CSP, which disallows inline scripts.
function externalReactPreamble(): Plugin {
	const path = '/react-refresh-preamble.js'
	const code = react.preambleCode.replace('__BASE__', '/')

	return {
		name: 'external-react-preamble',
		apply: 'serve',
		configureServer(server) {
			server.middlewares.use(path, (_req, res) => {
				res.setHeader('Content-Type', 'text/javascript')
				res.end(code)
			})
		},
		transformIndexHtml: {
			order: 'post',
			handler(html) {
				return html.replace(
					`<script type="module">${code}</script>`,
					`<script type="module" src="${path}"></script>`
				)
			},
		},
	}
}

export default defineConfig({
	plugins: [react(), externalReactPreamble(), tailwindcss(), svgr(), qrcode()],
})
