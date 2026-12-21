import PropTypes from 'prop-types';
import { Badge } from '../ui';

const ProjectBadge = ({ label }) => (
    <Badge tone="warning">
        <svg
            aria-hidden="true"
            className="h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
            fill="currentColor"
        >
            <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z" />
        </svg>
        {label}
    </Badge>
);

ProjectBadge.propTypes = {
    label: PropTypes.string.isRequired,
};

export default ProjectBadge;
