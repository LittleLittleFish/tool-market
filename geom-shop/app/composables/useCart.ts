type CartItem = {
  id: string
  productId: number
  productResourceId: string | null
  title: string
  subtitle: string
  coverImageUrl: string
  price_cents: number
  isOfficial: boolean
}

const CART_STORAGE_KEY = 'geom-shop-cart-v1'

export function useCart () {
  const items = useState<CartItem[]>('cart-items', () => [])
  const loaded = useState<boolean>('cart-loaded', () => false)

  function persist () {
    if (!import.meta.client) {
      return
    }
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items.value))
  }

  function load () {
    if (!import.meta.client || loaded.value) {
      return
    }
    loaded.value = true
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) {
      return
    }
    try {
      const parsed = JSON.parse(raw) as CartItem[]
      items.value = Array.isArray(parsed) ? parsed : []
    }
    catch {
      items.value = []
    }
  }

  function addItem (item: CartItem) {
    load()
    const index = items.value.findIndex(entry => entry.id === item.id)
    if (index >= 0) {
      items.value[index] = item
    }
    else {
      items.value.unshift(item)
    }
    persist()
  }

  function removeItem (id: string) {
    load()
    items.value = items.value.filter(item => item.id !== id)
    persist()
  }

  function clear () {
    items.value = []
    persist()
  }

  const count = computed(() => items.value.length)
  const totalCents = computed(() => items.value.reduce((sum, item) => sum + item.price_cents, 0))

  if (import.meta.client) {
    load()
  }

  return {
    items,
    count,
    totalCents,
    load,
    addItem,
    removeItem,
    clear,
  }
}

export type { CartItem }
