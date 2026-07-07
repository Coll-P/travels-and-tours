import 'dotenv/config'
import { getAzamPayEnvironment } from '../services/azampay/config.js'
import { generateAzamPayToken } from '../services/azampay/token.service.js'

async function main() {
  try {
    const result = await generateAzamPayToken()
    console.log('AzamPay token request succeeded')
    console.log('Environment:', getAzamPayEnvironment())
    console.log('Expires at:', result.expiresAt?.toISOString() ?? 'unknown')
    console.log('Token preview:', `${result.accessToken.slice(0, 24)}...`)
  } catch (error) {
    console.error('AzamPay token request failed')
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  }
}

void main()
