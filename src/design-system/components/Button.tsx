import * as React from 'react';
import { Icon, type IconName } from './Icon';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** primary: the one main action of a page. secondary: submits a form. quiet: cancel and the rest. danger: confirms a delete. */
  variant?: 'primary' | 'secondary' | 'quiet' | 'danger';
  icon?: IconName;
}

export function Button({ variant = 'secondary', icon, type = 'button', className = '', children, ...rest }: ButtonProps) {
  return (
    <button type={type} className={`jc-button jc-button--${variant} ${className}`} {...rest}>
      {icon && <Icon name={icon} size={14} />}
      {children}
    </button>
  );
}
