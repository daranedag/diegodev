import WebsitePreview from './WebsitePreview';
import ideaGarden from '../../../assets/img/ideaGarden-web.jpg';
import chilcos from '../../../assets/img/chilcos-web.jpg';
import bibleBff from '../../../assets/img/biblebff-web.jpg';
import ideaGardenCard from '../../../assets/img/ideaGarden-card.webp';
import chilcosCard from '../../../assets/img/chilcos-card.webp';
import bibleBffSmall from '../../../assets/img/biblebff-card-480.webp';
import bibleBffCard from '../../../assets/img/biblebff-card-800.webp';

const localPreviews = { project1: ideaGarden, project2: chilcos, project3: bibleBff };
const cardPreviews = { project1: ideaGardenCard, project2: chilcosCard, project3: bibleBffCard };
const assetUrl = asset => asset.src || asset;

// Preserve the original project imagery and reserve the aspect ratio before loading.
export default function ProjectImage({ project, detail = false }) {
    const local = localPreviews[project.id];
    const image = detail ? local : cardPreviews[project.id];
    return (
        <div className={`relative min-w-0 overflow-hidden bg-subtle ${detail ? 'aspect-video rounded-ds-md' : 'aspect-[16/10]'}`}>
            {local ? (
                <img src={assetUrl(image)} alt={detail ? project.title : ''} loading={detail ? 'eager' : 'lazy'} decoding="async"
                    srcSet={!detail && project.id === 'project3' ? `${assetUrl(bibleBffSmall)} 480w, ${assetUrl(bibleBffCard)} 800w` : undefined}
                    sizes={!detail && project.id === 'project3' ? '(min-width: 1280px) 380px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, calc(100vw - 40px)' : undefined}
                    className={`h-full w-full ${detail ? 'object-contain' : 'object-cover object-center'}`} />
            ) : project.productionLink ? (
                <WebsitePreview key={project.productionLink} url={project.productionLink} title={project.title} variant={detail ? 'detail' : 'featured'} />
            ) : (
                <div className="grid h-full place-items-center bg-brand-soft p-5 text-center font-heading text-xl font-semibold text-brand">{project.title}</div>
            )}
        </div>
    );
}
