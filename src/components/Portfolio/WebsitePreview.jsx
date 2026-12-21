import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';

const previewImages = {
    'simbiontejoyas.cl': '/previews/simbionte-joyas.jpg',
    'www.simbiontejoyas.cl': '/previews/simbionte-joyas.jpg',
};

const WebsitePreview = ({ url, title, variant = 'card' }) => {
    const isDetail = variant === 'detail';
    const [hasError, setHasError] = useState(false);
    const screenshotUrl = useMemo(() => {
        const hostname = new URL(url).hostname;
        return (
            previewImages[hostname] ||
            `https://v1.screenshot.11ty.dev/${encodeURIComponent(url)}/opengraph/`
        );
    }, [url]);
    const responsive = !isDetail && screenshotUrl === '/previews/simbionte-joyas.jpg';

    return (
        <div className="relative h-full w-full overflow-hidden bg-brand-soft">
            <div
                className="absolute inset-0 flex items-center justify-center px-6"
                aria-hidden="true"
            >
                <span className="text-center text-xl font-semibold tracking-wide text-brand">
                    {title}
                </span>
            </div>
            {!hasError && (
                <img
                    src={responsive ? '/previews/simbionte-joyas-640.webp' : screenshotUrl}
                    srcSet={responsive ? '/previews/simbionte-joyas-640.webp 640w, /previews/simbionte-joyas-960.webp 960w, /previews/simbionte-joyas.jpg 1200w' : undefined}
                    sizes={responsive ? '(min-width: 1280px) 640px, (min-width: 1024px) 52vw, calc(100vw - 40px)' : undefined}
                    alt={variant === 'featured' ? '' : title}
                    loading={isDetail ? 'eager' : 'lazy'}
                    decoding="async"
                    referrerPolicy="strict-origin-when-cross-origin"
                    onError={() => setHasError(true)}
                    className={`absolute inset-0 h-full w-full ${isDetail ? 'object-contain' : 'object-cover object-top'}`}
                />
            )}
        </div>
    );
};

WebsitePreview.propTypes = {
    url: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    variant: PropTypes.oneOf(['card', 'detail', 'featured']),
};

export default WebsitePreview;
