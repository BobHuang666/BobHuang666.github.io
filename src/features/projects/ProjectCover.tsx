import { SmartImage, ZoomableImage } from '@/shared/components/ui/SmartImage';
import type { Project } from '@/types';
import { gradient } from '@/utils/gradients';

/** 首页整张封面是详情链接，详情页才提供原图放大。 */
export function ProjectCover({ project, zoomable = false }: { project: Project; zoomable?: boolean }) {
  const [width, height] = project.imageSize;
  const image = (
    <SmartImage
      src={project.image}
      alt=""
      fallbackTitle={project.title}
      fallbackGradient={gradient(project.imageTone)}
      loading={zoomable ? 'eager' : 'lazy'}
      width={width}
      height={height}
      className="project-cover-image"
    />
  );

  // AiCV 原图由两张等宽的手机界面组成。用窗口分别显示左右半幅，放大时保留整张图。
  const preview = project.id === 'aicv-resume' ? (
    <span className="project-phones">
      <span className="phone-frame">{image}</span>
      <span className="phone-frame">{image}</span>
    </span>
  ) : <span className="browser-frame">{image}</span>;

  return (
    <div className="project-cover">
      {zoomable && project.image
        ? <ZoomableImage src={project.image} alt={project.title}>{preview}</ZoomableImage>
        : preview}
      {project.mobileImage && (
        <div className="phone-frame">
          <SmartImage
            src={project.mobileImage}
            alt={zoomable ? project.title + '手机版' : ''}
            width={585}
            height={1266}
            loading={zoomable ? 'eager' : 'lazy'}
            zoomable={zoomable}
            className="project-cover-image"
          />
        </div>
      )}
    </div>
  );
}
