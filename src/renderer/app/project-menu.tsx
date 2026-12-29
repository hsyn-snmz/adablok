import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { circuitPng } from '../circuit/save-picture';
import { showMessage } from '../stores/message';
import { copyProject, saveNow, showProblem, useProject } from '../stores/project';
import { useThree } from '../stores/three';
import { IconButton } from '../ui/controls';
import { CopyIcon, MoreIcon, PictureIcon, SaveIcon } from '../ui/icons';
import { Menu } from '../ui/menu';
import { NameSheet } from '../ui/name-sheet';

/** What can be done with the open project as a whole. */
export function ProjectMenu() {
  const { t } = useTranslation();
  const [place, setPlace] = useState<{ x: number; y: number } | null>(null);
  const [naming, setNaming] = useState(false);
  const name = useProject((state) => state.project?.name ?? '');

  const copy = async (wanted: string) => {
    const saved = await copyProject(wanted).catch(() => showProblem('disk'));
    if (saved) showMessage(t('project.copied', { name: saved }));
  };
  /** Asks for a place, such as a USB stick, and puts a file there. The open project goes on being saved as before. */
  const saveFile = async () => {
    await saveNow();
    const { project, saveState } = useProject.getState();
    if (!project) return;
    if (saveState === 'failed') return showProblem('disk');
    try {
      if (await window.api.projects.saveFile(project.id)) showMessage(t('project.fileSaved', { name: project.name }));
    } catch {
      showProblem('disk');
    }
  };
  const savePicture = async () => {
    const { project } = useProject.getState();
    if (!project) return;
    try {
      // While the circuit is shown in 3D, the picture is what is seen there.
      const png = await (useThree.getState().picture?.() ?? circuitPng(project));
      const saved = await window.api.projects.savePicture(project.name, png);
      if (saved) showMessage(t('project.pictureSaved'));
    } catch {
      showProblem('disk');
    }
  };
  return (
    <>
      <IconButton
        kind="plain"
        label={t('project.menu')}
        onClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          setPlace({ x: box.left, y: box.bottom + 4 });
        }}
      >
        <MoreIcon />
      </IconButton>
      {place && (
        <Menu
          {...place}
          onClose={() => setPlace(null)}
          items={[
            { id: 'file', label: t('project.saveFile'), icon: <SaveIcon />, run: () => void saveFile() },
            { id: 'copy', label: t('project.makeCopy'), icon: <CopyIcon />, run: () => setNaming(true) },
            {
              id: 'picture',
              label: t('project.savePicture'),
              icon: <PictureIcon />,
              run: () => void savePicture(),
            },
          ]}
        />
      )}
      {naming && (
        <NameSheet
          title={t('project.makeCopy')}
          text={t('project.copyText', { name })}
          name={name}
          action={t('project.copyAction')}
          onName={(wanted) => void copy(wanted)}
          onClose={() => setNaming(false)}
        />
      )}
    </>
  );
}
