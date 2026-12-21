import { currentWorkspaceState } from '@/auth/states/currentWorkspaceState';
import { workspacePublicDataState } from '@/auth/states/workspacePublicDataState';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { getWorkspacePageTitleFallback } from '~/utils/title-utils';

export const useWorkspacePageTitleFallback = (): string => {
  const currentWorkspace = useAtomStateValue(currentWorkspaceState);
  const workspacePublicData = useAtomStateValue(workspacePublicDataState);

  return getWorkspacePageTitleFallback({
    currentWorkspaceDisplayName: currentWorkspace?.displayName,
    publicWorkspaceDisplayName: workspacePublicData?.displayName,
  });
};
