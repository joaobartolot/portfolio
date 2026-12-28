import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { inject } from '@vercel/analytics'

if (import.meta.env.PROD) {
	inject()
	const beacon = document.createElement('script')
	beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js'
	beacon.dataset.cfBeacon = JSON.stringify({ token: '35ad152aba134e30a46a891b6529888c' })
	document.head.appendChild(beacon)
}

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<App />
	</StrictMode>
)
