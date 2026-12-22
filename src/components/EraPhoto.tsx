import type { EraId } from '../data/content';
import { eraImages } from '../data/eraImages';

export default function EraPhoto({ era }: { era: EraId }) {
  const image = eraImages[era];
  if (!image) return null;
  return (
    <>
      <figure className="era-photo">
        <img src={image.src} alt={image.alt} loading="eager" decoding="async" />
        <span className="era-photo-shade" aria-hidden="true" />
        <div className="era-photo-top">
          <span>{image.tag}</span>
          <span className="era-photo-live">
            <i aria-hidden="true" /> REAL PHOTO
          </span>
        </div>
        <figcaption className="era-photo-caption">
          <strong>{image.caption}</strong>
          <span>{image.credit} · 资料图，仅作科普示意</span>
        </figcaption>
      </figure>
      <div className="era-photo-note">
        <span className="micro-title">画面解读 / IMAGE NOTE</span>
        <p>{image.note}</p>
      </div>
    </>
  );
}
