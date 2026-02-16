import styled from 'styled-components';

export const LogoContainer = styled.div<{ $size: 'small' | 'medium' | 'large' }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

export const LogoImage = styled.img<{ $size: 'small' | 'medium' | 'large' }>`
  width: ${({ $size }) => ($size === 'small' ? '32px' : $size === 'medium' ? '40px' : '48px')};
  height: ${({ $size }) => ($size === 'small' ? '32px' : $size === 'medium' ? '40px' : '48px')};
  flex-shrink: 0;
  object-fit: contain;
`;

export const LogoText = styled.span<{ $size: 'small' | 'medium' | 'large' }>`
  font-size: ${({ theme, $size }) =>
    $size === 'small'
      ? theme.typography.fontSizeLg
      : $size === 'medium'
        ? theme.typography.fontSizeXl
        : theme.typography.fontSize2xl};
  font-weight: ${({ theme }) => theme.typography.fontWeightBold};
  color: ${({ theme }) => theme.colors.primary};
  white-space: nowrap;
`;

