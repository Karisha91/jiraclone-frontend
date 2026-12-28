import * as React from 'react';
import { Icon, type IconName } from './Icon';

export interface IconButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: IconName;
  /** Says what the button does, with the item's name: "Delete issue 12". Also shown as the tooltip. */
  label: string;
}

export function IconButton({ icon, label, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button type={type} className="jc-iconbutton" aria-label={label} title={label} {...rest}>
      <Icon name={icon} />
    </button>
  );
}
