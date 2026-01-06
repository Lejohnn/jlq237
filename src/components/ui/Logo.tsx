import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  showText?: boolean
  href?: string
  className?: string
}

const sizeClasses = {
  sm: 'w-12 h-12',   // 48px - Très visible
  md: 'w-16 h-16',   // 64px - Bien visible
  lg: 'w-24 h-24',   // 96px - Très proéminent
  xl: 'w-32 h-32'    // 128px - Maximum d'impact
}

const textSizes = {
  sm: 'text-sm',
  md: 'text-lg',
  lg: 'text-xl',
  xl: 'text-2xl'
}

export function Logo({ 
  size = 'md', 
  showText = true, 
  href = '/',
  className 
}: LogoProps) {
  const LogoContent = () => (
    <div className={cn('flex items-center space-x-3 group', className)}>
      <div className={cn('relative flex-shrink-0', sizeClasses[size])}>
        <Image
          src="/logo/JLQ.png"
          alt="JohnnyLaQualité Logo"
          fill
          className="object-contain transition-transform duration-300 group-hover:scale-105"
          priority
          sizes={`${size === 'sm' ? '48px' : size === 'md' ? '64px' : size === 'lg' ? '96px' : '128px'}`}
        />
      </div>
      {showText && (
        <div className="flex flex-col">
          <span className={cn('font-bold text-gray-900 leading-tight', textSizes[size])}>
            JohnnyLaQualité
          </span>
          <span className={cn('text-gray-500 leading-tight', {
            'text-xs': size === 'sm',
            'text-xs': size === 'md',
            'text-sm': size === 'lg',
            'text-sm': size === 'xl'
          })}>
            Yaoundé
          </span>
        </div>
      )}
    </div>
  )

  if (href) {
    return (
      <Link href={href} className="block">
        <LogoContent />
      </Link>
    )
  }

  return <LogoContent />
}

// Version simple pour les favicons et petites icônes
export function LogoIcon({ size = 'md', className }: { size?: LogoProps['size']; className?: string }) {
  return (
    <div className={cn('relative flex-shrink-0', sizeClasses[size], className)}>
      <Image
        src="/logo/JLQ.png"
        alt="JohnnyLaQualité Logo"
        fill
        className="object-contain"
        priority
        sizes={`${size === 'sm' ? '48px' : size === 'md' ? '64px' : size === 'lg' ? '96px' : '128px'}`}
      />
    </div>
  )
}
