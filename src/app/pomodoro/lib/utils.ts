import { useIsCommandCenterOpen } from "@/app/pomodoro/components/command-center/command-center-store";
import { useIsSettingsMenuOpen } from "@/app/pomodoro/components/settings-menu/settings-menu-store";
import { useIsHelpModalOpen } from "@/app/pomodoro/components/shortcuts/shortcuts-modal-store";
import { useIsWhiteNoiseMenuOpen } from "@/app/pomodoro/components/white-noise/white-noise-store";

export function useIsAnyMenuOpen() {
  const isHelpModalOpen = useIsHelpModalOpen();
  const isSettingsMenuOpen = useIsSettingsMenuOpen();
  const isWhiteNoiseMenuOpen = useIsWhiteNoiseMenuOpen();
  const isCommandCenterOpen = useIsCommandCenterOpen();

  return (
    isHelpModalOpen ||
    isSettingsMenuOpen ||
    isWhiteNoiseMenuOpen ||
    isCommandCenterOpen
  );
}
