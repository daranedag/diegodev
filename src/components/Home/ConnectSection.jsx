import { useTranslation, Trans } from 'react-i18next';
import { ArrowUpRightIcon, EnvelopeIcon, CodeBracketIcon, ChatBubbleLeftRightIcon, CameraIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import { ButtonLink } from '../ui';

const socials = [
    { name: 'LinkedIn', href: 'https://www.linkedin.com/in/daranedag/', Icon: UserGroupIcon },
    { name: 'GitHub', href: 'https://github.com/daranedag/', Icon: CodeBracketIcon },
    { name: 'X / Twitter', href: 'https://x.com/mr_diegui', Icon: ChatBubbleLeftRightIcon },
    { name: 'Instagram', href: 'https://www.instagram.com/mrdiegui/', Icon: CameraIcon },
];

const ConnectSection = () => {
    const { t } = useTranslation();

    return (
        <section id="ConnectSection" aria-labelledby="connect-title" className="mt-16 rounded-ds-xl border border-line bg-panel p-6 sm:mt-24 sm:p-10 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12">
            <div>
                <h2 id="connect-title" className="font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                    {t('connect.title')}
                </h2>
                <p className="mt-4 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
                    <Trans i18nKey="connect.description" components={{ br: <br /> }} />
                </p>
                <ButtonLink href="mailto:daranedag@gmail.com" className="mt-6">
                    <EnvelopeIcon className="h-5 w-5" aria-hidden="true" />
                    {t('connect.email')}
                </ButtonLink>
            </div>
            <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:mt-0">
                {socials.map(({ name, href, Icon }) => (
                    <li key={name}>
                        <a href={href} target="_blank" rel="noopener noreferrer" aria-label={t('connect.openSocial', { name })} className="group flex min-h-[56px] items-center gap-3 rounded-ds-md border border-line bg-canvas px-4 py-3 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand">
                            <Icon className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                            <span className="flex-1">{name}</span>
                            <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                        </a>
                    </li>
                ))}
            </ul>
        </section>
    );
};

export default ConnectSection;
