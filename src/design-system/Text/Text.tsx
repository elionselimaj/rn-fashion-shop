import type { FC } from 'react';
import type { TextProps as RNTextProps } from 'react-native';
import styled, { css } from 'styled-components/native';
import type { Theme } from '@theme/theme';
import type { TypefaceName } from '@theme/typography';

type TextProps = RNTextProps & {
  type?: TypefaceName;
  color?: keyof Theme['colors'];
  center?: boolean;
};

export const Text: FC<TextProps> = ({
  type = 'body',
  color = 'text',
  center = false,
  ...rest
}) => <AppText $type={type} $color={color} $center={center} {...rest} />;

type AppTextProps = {
  $type: TypefaceName;
  $color: keyof Theme['colors'];
  $center: boolean;
};

const AppText = styled.Text<AppTextProps>`
  ${({ theme, $type }) => {
    const face = theme.text[$type];
    return css`
      font-family: ${face.fontFamily};
      font-weight: ${face.fontWeight};
      font-size: ${face.fontSize}px;
      line-height: ${face.lineHeight}px;
    `;
  }}
  color: ${({ theme, $color }) => theme.colors[$color]};
  text-align: ${({ $center }) => ($center ? 'center' : 'left')};
`;
