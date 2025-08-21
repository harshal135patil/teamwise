import { FC, useEffect, useState } from 'react'
import { ImageBaseUrl, ImagePath } from '../../constants'
import { ImageProps } from '../../types'

const Image: FC<ImageProps> = ({ src, fallbackSrc, alt, ...rest }) => {
  const getResolvedSrc = (source: string | any) => {
    if (typeof source === 'string') {
      const normalizedSrc = source.trim()

      if (normalizedSrc.startsWith('http') || normalizedSrc.startsWith('data:') || normalizedSrc.startsWith('//')) {
        return normalizedSrc
      }

      if (normalizedSrc.startsWith('/')) {
        return `${ImagePath}${normalizedSrc}`
      }

      return `${ImageBaseUrl}/${normalizedSrc.replace(/^\//, '')}`
    }

    return String(source)
  }

  const [imgSrc, setImgSrc] = useState<string>(() => getResolvedSrc(src))

  useEffect(() => {
    setImgSrc(getResolvedSrc(src))
  }, [src])

  const handleError = () => {
    if (fallbackSrc) {
      setImgSrc(fallbackSrc)
    }
  }

  return <img src={imgSrc} alt={alt} onError={handleError} {...rest} />
}

export default Image
