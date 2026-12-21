import WebsitePreview from './WebsitePreview';
import ideaGarden from '../../../assets/img/ideaGarden-web.jpg';
import chilcos from '../../../assets/img/chilcos-web.jpg';
import bibleBff from '../../../assets/img/biblebff-web.jpg';

const localPreviews = { project1: ideaGarden, project2: chilcos, project3: bibleBff };

// Preserve the original project imagery and reserve the aspect ratio before loading.
export default function ProjectImage({ project, detail = false }) {
    const local = localPreviews[project.id];
    return (
        <div className={`relative min-w-0 overflow-hidden bg-subtle ${detail ? 'aspect-video rounded-ds-md' : 'aspect-[16/10]'}`}>
            {local ? (
                <img src={local.src || local} alt={detail ? project.title : ''} loading={detail ? 'eager' : 'lazy'} decoding="async"
                    className={`h-full w-full ${detail ? 'object-contain' : 'object-cover object-center'}`} />
            ) : project.productionLink ? (
                <WebsitePreview key={project.productionLink} url={project.productionLink} title={project.title} variant={detail ? 'detail' : 'featured'} />
            ) : (
                <div className="grid h-full place-items-center bg-brand-soft p-5 text-center font-heading text-xl font-semibold text-brand">{project.title}</div>
            )}
        </div>
    );
}
