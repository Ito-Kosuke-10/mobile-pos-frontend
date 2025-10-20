// API Configuration for Frontend
// 疎結合のためのAPI設定

interface ApiConfig {
  baseUrl: string
  endpoints: {
    health: string
    productsSearch: string
    purchase: string
  }
  timeout: number
  retries: number
}

// 環境に応じたAPI設定
const getApiConfig = (): ApiConfig => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
  
  return {
    baseUrl,
    endpoints: {
      health: '/health',
      productsSearch: '/api/products/search',
      purchase: '/api/purchase'
    },
    timeout: 30000, // 30秒
    retries: 3
  }
}

// シングルトンでAPI設定を管理
class ApiConfigManager {
  private static instance: ApiConfigManager
  private config: ApiConfig

  private constructor() {
    this.config = getApiConfig()
  }

  public static getInstance(): ApiConfigManager {
    if (!ApiConfigManager.instance) {
      ApiConfigManager.instance = new ApiConfigManager()
    }
    return ApiConfigManager.instance
  }

  public getConfig(): ApiConfig {
    return this.config
  }

  public updateBaseUrl(newBaseUrl: string): void {
    this.config.baseUrl = newBaseUrl
  }

  public getFullUrl(endpoint: string): string {
    return `${this.config.baseUrl}${endpoint}`
  }
}

export default ApiConfigManager
export type { ApiConfig }
