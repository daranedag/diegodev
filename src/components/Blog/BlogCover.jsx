import { useEffect, useRef, useState } from 'react';
import { blogCoverAttempt } from '../../lib/blog-cover.mjs';

function CoverImage({ source, featured, detail, priority }) {
    const imageRef = useRef(null);
    const [stage, setStage] = useState(0);
    // Prefer cookie-free requests. Keep the original image as a compatibility
    // fallback if a CDN transformation or its CORS configuration fails.
    const props = blogCoverAttempt(source, stage, { featured, detail });
    const onError = () => setStage(current => current === stage ? current + 1 : current);

    useEffect(() => {
        // An SSR image can fail before React attaches the error listener.
        const image = imageRef.current;
        if (image?.complete && image.naturalWidth === 0) {
            setStage(current => current === stage ? current + 1 : current);
        }
    }, [stage]);

    if (!props) return null;
    return <img key={stage} ref={imageRef} {...props} alt="" loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined} decoding="async" referrerPolicy="no-referrer"
        className="h-full w-full object-cover" onError={onError} />;
}

export default function BlogCover({ source, featured = false, detail = false, priority = false }) {
    return <CoverImage key={source} source={source} featured={featured} detail={detail} priority={priority} />;
}
