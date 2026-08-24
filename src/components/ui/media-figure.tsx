import Image, { type ImageProps } from 'next/image'

type MediaFigureBaseProps = Pick<
  ImageProps,
  'alt' | 'fetchPriority' | 'priority' | 'sizes' | 'src'
> & {
  caption?: string
}

type MediaFigureDimensions = Readonly<{
  height: NonNullable<ImageProps['height']>
  width: NonNullable<ImageProps['width']>
}>

type MediaFigureProps = MediaFigureBaseProps & MediaFigureDimensions & Readonly<{
  fill?: boolean
}>

export function MediaFigure({
  alt,
  caption,
  fetchPriority,
  fill = false,
  height,
  priority,
  sizes,
  src,
  width,
}: MediaFigureProps) {
  if (!alt.trim()) {
    throw new Error('MediaFigure requires nonempty alt text for content images.')
  }

  if (fill) {
    return (
      <figure className="ui-media-figure ui-media-figure--fill">
        <div
          className="ui-media-figure__frame"
          style={{ aspectRatio: `${width} / ${height}` }}
        >
          <Image
            alt={alt}
            fetchPriority={fetchPriority}
            fill
            priority={priority}
            sizes={sizes}
            src={src}
            style={{ objectFit: 'cover' }}
          />
        </div>
        {caption ? <figcaption>{caption}</figcaption> : null}
      </figure>
    )
  }

  return (
    <figure className="ui-media-figure">
      <Image
        alt={alt}
        fetchPriority={fetchPriority}
        height={height}
        priority={priority}
        sizes={sizes}
        src={src}
        width={width}
      />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  )
}

export default MediaFigure
