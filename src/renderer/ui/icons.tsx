import type { ReactNode } from 'react';
import { ICON_PATHS } from '@shared/icon-paths';

const icon = (content: ReactNode, viewBox = '0 0 24 24') =>
  function Icon({ size = 20 }: { size?: number }) {
    return (
      <svg
        width={size}
        height={size}
        viewBox={viewBox}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {content}
      </svg>
    );
  };

export const HomeIcon = icon(
  <path d="M4 11l8-7 8 7v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19zM9.5 20.5v-6h5v6" />,
);
export const FolderIcon = icon(
  <path d="M3 18V6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.500h7.500A1.5 1.5 0 0 1 20 9v2M3 18.5 5.8 11H22l-2.8 8H4.200A1.2 1.2 0 0 1 3 18z" />,
);
export const SettingsIcon = icon(<path d={ICON_PATHS.gear} />);
export const AboveIcon = icon(
  <path d="M12 3v8M8.800 8l3.200 3.200L15.200 8M12 13.500l8.500 3.800L12 21l-8.500-3.700z" />,
);
export const MinimizeIcon = icon(<path d="M5 12h14" />);
export const MaximizeIcon = icon(<rect x="5.5" y="5.5" width="13" height="13" rx="2.5" />);
export const RestoreIcon = icon(
  <path d="M9 8V6.500A1.5 1.5 0 0 1 10.5 5h7A1.5 1.5 0 0 1 19 6.500v7a1.5 1.5 0 0 1-1.5 1.500H16M6.5 9h7A1.5 1.5 0 0 1 15 10.500v7a1.5 1.5 0 0 1-1.5 1.500h-7A1.5 1.5 0 0 1 5 17.500v-7A1.5 1.5 0 0 1 6.5 9z" />,
);
export const CloseIcon = icon(<path d="M6 6l12 12M18 6L6 18" />);
export const CheckIcon = icon(<path d="M5 12.500l4.5 4.500L19 7.5" />);
export const UndoIcon = icon(<path d="M8 6.500L4 10.500l4 4M4.5 10.500H15a4 4 0 0 1 4 4v3.5" />);
export const RedoIcon = icon(<path d="M16 6.500l4 4-4 4M19.5 10.500H9a4 4 0 0 0-4 4v3.5" />);
export const CircuitIcon = icon(<path d={ICON_PATHS.circuit} />);
export const CodeIcon = icon(<path d={ICON_PATHS.blocks} />);
export const PlayIcon = icon(<path d={ICON_PATHS.play} fill="currentColor" />);
export const StopIcon = icon(<rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor" />);
export const UploadIcon = icon(<path d="M12 15.500V4.500M7.5 8.500L12 4l4.5 4.500M5 20h14" />);
export const SearchIcon = icon(
  <>
    <circle cx="10.5" cy="10.5" r="6" />
    <path d="M15.2 15.200L20.5 20.5" />
  </>,
);
export const PlusIcon = icon(<path d="M12 5v14M5 12h14" />);
export const MinusIcon = icon(<path d="M5 12h14" />);
export const MoreIcon = icon(
  <g fill="currentColor" stroke="none">
    <circle cx="5" cy="12" r="2.6" />
    <circle cx="12" cy="12" r="2.6" />
    <circle cx="19" cy="12" r="2.6" />
  </g>,
);
export const ChevronIcon = icon(<path d="M9.5 6l6 6-6 6" />);
export const BackIcon = icon(<path d="M14.5 6l-6 6 6 6" />);
export const PauseIcon = icon(<path d="M8.5 6v12M15.5 6v12" strokeWidth="3.6" />);
export const NextIcon = icon(
  <>
    <path d="M6.500 6.500v11l8.500-5.500z" fill="currentColor" />
    <path d="M18 6.500v11" />
  </>,
);
export const BookIcon = icon(<path d={ICON_PATHS.book} />);
export const PanelIcon = icon(
  <path d="M5.5 4.500h13A1.5 1.5 0 0 1 20 6v12a1.5 1.5 0 0 1-1.5 1.500h-13A1.5 1.5 0 0 1 4 18V6a1.5 1.5 0 0 1 1.5-1.500zM14 4.500v15" />,
);
/** Back to the beginning; not to be confused with turning a part. */
export const RestartIcon = icon(<path d={ICON_PATHS.restart} fill="currentColor" />);
export const PartsIcon = icon(
  <path d="M5.5 4.5h13A1.5 1.5 0 0 1 20 6v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18V6a1.5 1.5 0 0 1 1.5-1.5zM10 4.5v15" />,
);
export const RotateIcon = icon(<path d="M19 12a7 7 0 1 1-2.5-5.400M19.5 4v4.500H15" />);
export const CopyIcon = icon(
  <path d="M9.5 8.500h9A1.5 1.5 0 0 1 20 10v9a1.5 1.5 0 0 1-1.5 1.500h-9A1.5 1.5 0 0 1 8 19v-9a1.5 1.5 0 0 1 1.5-1.500zM5 15.500A1.5 1.5 0 0 1 3.5 14V5A1.5 1.5 0 0 1 5 3.500h9A1.5 1.5 0 0 1 15.5 5" />,
);
export const TrashIcon = icon(<path d="M4 6.500h16M9 6V4h6v2M6 6.500l1 14h10l1-14" />);
export const UsbIcon = icon(<path d="M12 21V4M9 6.500L12 3l3 3.500M12 16l-5-3v-3M12 13.500l5-2.500V8.5" />);
export const FlatIcon = icon(<path d={ICON_PATHS.board} />);
export const CubeIcon = icon(<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9" />);
export const PencilIcon = icon(<path d={ICON_PATHS.pencil} />);
export const PictureIcon = icon(
  <path d="M5 5h14a1.5 1.5 0 0 1 1.5 1.500v11A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.500v-11A1.5 1.5 0 0 1 5 5zM4 16.500l4.5-4.500 3.5 3.500 2.5-2.500 5.5 5M15.500 9v.1" />,
);
export const SaveIcon = icon(<path d="M12 4v11M7.5 11l4.5 4.500L16.5 11M5 20h14" />);
export const WarningIcon = icon(<path d="M12 4L2.8 19.500h18.400zM12 10v4.500M12 17v.1" />);
export const StopSignIcon = icon(
  <path d="M8.3 3h7.400L21 8.300v7.400L15.7 21H8.300L3 15.700V8.300zM12 7.500v5.500M12 16.300v.1" />,
);
export const HelpIcon = icon(
  <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.3 9.500a2.7 2.7 0 1 1 3.9 2.400c-.8.4-1.2.9-1.2 1.800M12 17v.1" />,
);
export const FitIcon = icon(
  <path d="M4 9V5.500A1.5 1.5 0 0 1 5.5 4H9M15 4h3.500A1.5 1.5 0 0 1 20 5.500V9M20 15v3.500a1.5 1.5 0 0 1-1.5 1.500H15M9 20H5.500A1.5 1.5 0 0 1 4 18.500V15" />,
);
export const FlagIcon = icon(<path d={ICON_PATHS.flag} />);
export const BulbIcon = icon(<path d={ICON_PATHS.bulb} />);
export const TerminalIcon = icon(<path d={ICON_PATHS.terminal} />);
export const ClockIcon = icon(<path d={ICON_PATHS.clock} />);
export const MeterIcon = icon(<path d={ICON_PATHS.gauge} />);
export const NoteIcon = icon(<path d={ICON_PATHS.note} />);
export const MuteIcon = icon(<path d={`${ICON_PATHS.note}M4 4l16 16`} />);
