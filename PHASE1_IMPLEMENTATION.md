# 🚀 Phase 1 - Guide d'Implémentation Concrète
## Actions Immédiates Cette Semaine

---

## 📦 ÉTAPE 1 : Cloudinary (2-3 jours)

### 1.1. Créer un compte Cloudinary

1. Aller sur https://cloudinary.com
2. Créer un compte gratuit (25GB/mois gratuit)
3. Noter vos credentials depuis le Dashboard :
   - Cloud Name
   - API Key
   - API Secret

### 1.2. Installation

```bash
npm install cloudinary next-cloudinary @cloudinary/url-gen @cloudinary/react
```

### 1.3. Configuration

**Créer `src/lib/cloudinary.ts` :**

```typescript
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export default cloudinary;

// Helper pour upload
export async function uploadImage(file: File): Promise<string> {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      {
        resource_type: 'image',
        folder: 'johnnylaqualite/products',
        transformation: [
          { width: 1200, height: 1200, crop: 'limit' },
          { quality: 'auto', fetch_format: 'auto' },
        ],
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result!.secure_url);
      }
    ).end(buffer);
  });
}

// Helper pour upload multiple
export async function uploadImages(files: File[]): Promise<string[]> {
  const uploads = files.map(file => uploadImage(file));
  return Promise.all(uploads);
}
```

**Ajouter dans `.env.local` :**

```env
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=votre_cloud_name
CLOUDINARY_API_KEY=votre_api_key
CLOUDINARY_API_SECRET=votre_api_secret
```

### 1.4. Créer API Route pour Upload

**Créer `src/app/api/upload/route.ts` :**

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { uploadImage } from '@/lib/cloudinary';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Vérifier le type
    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'Invalid file type' }, { status: 400 });
    }

    // Vérifier la taille (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large' }, { status: 400 });
    }

    const url = await uploadImage(file);

    return NextResponse.json({ url });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Upload failed' },
      { status: 500 }
    );
  }
}
```

### 1.5. Mettre à jour ImageUpload Component

**Modifier `src/components/ui/ImageUpload.tsx` :**

```typescript
'use client'

import { useState, useRef } from 'react'
import { Button } from './Button'
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react'

interface ImageUploadProps {
  images: string[]
  onImagesChange: (images: string[]) => void
  maxImages?: number
  className?: string
}

export function ImageUpload({ images, onImagesChange, maxImages = 5, className = '' }: ImageUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const uploadToCloudinary = async (file: File): Promise<string> => {
    const formData = new FormData()
    formData.append('file', file)

    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    })

    if (!response.ok) {
      throw new Error('Upload failed')
    }

    const data = await response.json()
    return data.url
  }

  const handleFileSelect = async (files: FileList | null) => {
    if (!files) return

    const remainingSlots = maxImages - images.length
    const filesToUpload = Array.from(files).slice(0, remainingSlots)

    setUploading(true)

    try {
      const uploadPromises = filesToUpload.map(file => uploadToCloudinary(file))
      const uploadedUrls = await Promise.all(uploadPromises)
      onImagesChange([...images, ...uploadedUrls])
    } catch (error) {
      console.error('Upload error:', error)
      alert('Erreur lors du téléversement des images')
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    if (!uploading) {
      handleFileSelect(e.dataTransfer.files)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    if (!uploading) {
      setIsDragOver(true)
    }
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index)
    onImagesChange(newImages)
  }

  const openFileDialog = () => {
    if (!uploading) {
      fileInputRef.current?.click()
    }
  }

  return (
    <div className={className}>
      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          isDragOver
            ? 'border-[#81ae45] bg-green-50'
            : uploading
            ? 'border-gray-300 bg-gray-50 cursor-wait'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => handleFileSelect(e.target.files)}
          className="hidden"
          disabled={uploading}
        />

        {uploading && (
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="w-8 h-8 text-[#81ae45] animate-spin" />
            <p className="text-sm text-gray-600">Téléversement en cours...</p>
          </div>
        )}

        {!uploading && images.length === 0 && (
          <div className="space-y-4">
            <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
              <Upload className="w-6 h-6 text-gray-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">
                Glissez-déposez vos images ici
              </p>
              <p className="text-sm text-gray-500">
                ou{' '}
                <button
                  type="button"
                  onClick={openFileDialog}
                  className="text-[#81ae45] hover:text-[#6d9438] font-medium"
                >
                  parcourez vos fichiers
                </button>
              </p>
              <p className="text-xs text-gray-400 mt-2">
                PNG, JPG, JPEG jusqu'à {maxImages} images (Max 5MB par image)
              </p>
            </div>
          </div>
        )}

        {!uploading && images.length > 0 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {images.map((image, index) => (
                <div key={index} className="relative group">
                  <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                    <img
                      src={image}
                      alt={`Upload ${index + 1}`}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  {index === 0 && (
                    <div className="absolute bottom-2 left-2 bg-[#81ae45] text-white text-xs px-2 py-1 rounded">
                      Image principale
                    </div>
                  )}
                </div>
              ))}
            </div>

            {images.length < maxImages && (
              <div className="text-center">
                <Button
                  type="button"
                  variant="outline"
                  onClick={openFileDialog}
                  className="inline-flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  Ajouter plus d'images ({images.length}/{maxImages})
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {images.length > 0 && (
        <div className="mt-4 text-sm text-gray-500">
          <p>• La première image sera utilisée comme image principale</p>
          <p>• Images optimisées automatiquement via Cloudinary</p>
        </div>
      )}
    </div>
  )
}
```

### 1.6. Utiliser next/image partout

**Remplacer les `<img>` par :**

```typescript
import Image from 'next/image'

// Au lieu de:
<img src={product.thumbnail} alt={product.name} />

// Utiliser:
<Image
  src={product.thumbnail || '/placeholder.png'}
  alt={product.name}
  width={400}
  height={400}
  className="object-cover"
  loading="lazy"
/>
```

---

## 📊 ÉTAPE 2 : Google Analytics 4 (1 jour)

### 2.1. Créer compte GA4

1. Aller sur https://analytics.google.com
2. Créer une propriété
3. Choisir "Site web"
4. Noter le "Measurement ID" (format: G-XXXXXXXXXX)

### 2.2. Installation

```bash
npm install @next/third-parties
```

### 2.3. Configuration

**Modifier `src/app/layout.tsx` :**

```typescript
import { GoogleAnalytics } from '@next/third-parties/google'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body>
        {children}
        {process.env.NEXT_PUBLIC_GA_ID && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
        )}
      </body>
    </html>
  )
}
```

**Ajouter dans `.env.local` :**

```env
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
```

### 2.4. Événements E-commerce

**Créer `src/lib/analytics.ts` :**

```typescript
// Types pour TypeScript
declare global {
  interface Window {
    gtag: (
      command: string,
      targetId: string,
      config?: Record<string, any>
    ) => void
  }
}

export function trackEvent(
  action: string,
  category: string,
  label?: string,
  value?: number
) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value,
    })
  }
}

export function trackPurchase(orderId: string, value: number, items: any[]) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'purchase', {
      transaction_id: orderId,
      value: value,
      currency: 'XAF',
      items: items.map(item => ({
        item_id: item.id,
        item_name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
    })
  }
}

export function trackProductView(productId: string, productName: string, price: number) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'view_item', {
      currency: 'XAF',
      value: price,
      items: [
        {
          item_id: productId,
          item_name: productName,
          price: price,
        },
      ],
    })
  }
}

export function trackAddToCart(productId: string, productName: string, price: number) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'add_to_cart', {
      currency: 'XAF',
      value: price,
      items: [
        {
          item_id: productId,
          item_name: productName,
          price: price,
        },
      ],
    })
  }
}
```

**Utiliser dans vos composants :**

```typescript
import { trackProductView, trackAddToCart } from '@/lib/analytics'

// Sur la page produit
useEffect(() => {
  if (product) {
    trackProductView(product.id, product.name, product.price)
  }
}, [product])

// Sur ajout au panier
const handleAddToCart = () => {
  trackAddToCart(product.id, product.name, product.price)
  // ... logique d'ajout
}
```

---

## 🔍 ÉTAPE 3 : Recherche Améliorée (3-4 jours)

### 3.1. Ajouter index MySQL

**Créer migration Prisma :**

```sql
-- Ajouter dans votre migration MySQL
CREATE FULLTEXT INDEX idx_product_search ON products(name, description, shortDescription);
CREATE INDEX idx_product_category ON products(categoryId);
CREATE INDEX idx_product_price ON products(price);
CREATE INDEX idx_product_stock ON products(stock);
```

### 3.2. Améliorer la recherche

**Modifier `src/app/api/products/route.ts` :**

```typescript
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const search = searchParams.get('search')
  const category = searchParams.get('category')
  const minPrice = searchParams.get('minPrice')
  const maxPrice = searchParams.get('maxPrice')
  const inStock = searchParams.get('inStock')
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '12')

  const where: any = {
    isActive: true,
  }

  // Recherche full-text (MySQL)
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
      { shortDescription: { contains: search, mode: 'insensitive' } },
    ]
  }

  // Filtres
  if (category) {
    where.categoryId = category
  }

  if (minPrice || maxPrice) {
    where.price = {}
    if (minPrice) where.price.gte = parseFloat(minPrice)
    if (maxPrice) where.price.lte = parseFloat(maxPrice)
  }

  if (inStock === 'true') {
    where.stock = { gt: 0 }
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: [
        search ? { name: 'asc' } : { createdAt: 'desc' },
      ],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
  ])

  return NextResponse.json({
    products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  })
}
```

### 3.3. UI Recherche Améliorée

**Créer `src/components/product/SearchBar.tsx` :**

```typescript
'use client'

import { useState, useEffect } from 'react'
import { Search, X } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'

export function SearchBar() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('search') || '')

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query) {
        router.push(`/products?search=${encodeURIComponent(query)}`)
      } else {
        router.push('/products')
      }
    }, 300) // Debounce 300ms

    return () => clearTimeout(timer)
  }, [query, router])

  return (
    <div className="relative w-full max-w-lg">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Rechercher un produit..."
        className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#81ae45] focus:border-transparent"
      />
      {query && (
        <button
          onClick={() => setQuery('')}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>
      )}
    </div>
  )
}
```

---

## 💾 ÉTAPE 4 : Cache Redis (2 jours)

### 4.1. Option A : Vercel KV (Recommandé si sur Vercel)

```bash
npm install @vercel/kv
```

**Créer `src/lib/cache.ts` :**

```typescript
import { kv } from '@vercel/kv'

const CACHE_TTL = 3600 // 1 heure

export async function getCached<T>(
  key: string,
  fetcher: () => Promise<T>
): Promise<T> {
  try {
    const cached = await kv.get<T>(key)
    if (cached) {
      return cached
    }

    const data = await fetcher()
    await kv.set(key, data, { ex: CACHE_TTL })
    return data
  } catch (error) {
    console.error('Cache error:', error)
    return fetcher()
  }
}

export async function invalidateCache(pattern: string) {
  try {
    const keys = await kv.keys(pattern)
    if (keys.length > 0) {
      await kv.del(...keys)
    }
  } catch (error) {
    console.error('Cache invalidation error:', error)
  }
}
```

**Utiliser dans API routes :**

```typescript
import { getCached, invalidateCache } from '@/lib/cache'

export async function GET(request: NextRequest) {
  const products = await getCached('products:all', async () => {
    return prisma.product.findMany({
      where: { isActive: true },
      include: { category: true },
    })
  })

  return NextResponse.json(products)
}
```

### 4.2. Option B : Upstash Redis (Si pas sur Vercel)

```bash
npm install @upstash/redis
```

Configuration similaire, juste changer l'import.

---

## ✅ Checklist Phase 1

- [ ] Cloudinary configuré et fonctionnel
- [ ] Images uploadées vers Cloudinary
- [ ] Composant ImageUpload mis à jour
- [ ] Google Analytics 4 installé
- [ ] Événements e-commerce trackés
- [ ] Recherche améliorée avec index
- [ ] Filtres produits fonctionnels
- [ ] Cache Redis implémenté
- [ ] Performance testée (< 2s chargement)
- [ ] Mobile testé et optimisé

---

## 📈 Tests de Performance

**Avant Phase 1 :**
- Temps de chargement : ~4-6s
- Poids page : ~3-5MB (images)
- Score Lighthouse : 40-50

**Après Phase 1 :**
- Temps de chargement : < 2s
- Poids page : < 1MB
- Score Lighthouse : 80-90

---

**Bon courage ! 🚀**

