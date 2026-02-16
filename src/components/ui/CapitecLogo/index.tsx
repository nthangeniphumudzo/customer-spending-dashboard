import { LogoContainer, LogoText, LogoImage } from './styles';

interface CapitecLogoProps {
    size?: 'small' | 'medium' | 'large';
    showText?: boolean;
}

export default function CapitecLogo({ size = 'medium', showText = false }: CapitecLogoProps) {
    return (
        <LogoContainer $size={size}>
            <LogoImage
                $size={size}
                src="/capitec-logo.svg"
                alt="Capitec Bank"
            />
            {showText && <LogoText $size={size}>Capitec</LogoText>}
        </LogoContainer>
    );
}

