import { useCallback, useEffect } from "react";
import {
  useCommandCenterActions,
  useIsCommandCenterOpen,
} from "@/app/pomodoro/components/command-center/command-center-store";
import { useSettingsMenuActions } from "@/app/pomodoro/components/settings-menu/settings-menu-store";
import { useKeyboardShortcutsModalActions } from "@/app/pomodoro/components/shortcuts/shortcuts-modal-store";
import {
  useIsTimerRunning,
  useSettingsActions,
  useTimerActions,
} from "@/app/pomodoro/components/timer/timer-store";
import { useWhiteNoiseActions } from "@/app/pomodoro/components/white-noise/white-noise-store";
import { SHORTCUT_KEYS } from "@/app/pomodoro/lib/constants";
import { useIsAnyMenuOpen } from "@/app/pomodoro/lib/utils";

export function useShortcuts() {
  const isTimerRunning = useIsTimerRunning();
  const { play, pause } = useTimerActions();
  const { changeCurrentActivity } = useSettingsActions();
  const { handleWhiteNoiseMenuShortcut } = useWhiteNoiseActions();
  const { handleSettingsMenuShortcut } = useSettingsMenuActions();
  const { handleHelpModalShortcut } = useKeyboardShortcutsModalActions();
  const isCommandCenterOpen = useIsCommandCenterOpen();
  const { setIsCommandCenterOpen } = useCommandCenterActions();
  const isAnyMenuOpen = useIsAnyMenuOpen();

  const handleCommandCenterShortcut = useCallback(
    (e: KeyboardEvent) => {
      if (
        SHORTCUT_KEYS.COMMAND_CENTER.includes(e.key) &&
        SHORTCUT_KEYS.CTRL_OR_META(e)
      ) {
        e.preventDefault();
        setIsCommandCenterOpen(true);
        return true;
      }
    },
    [setIsCommandCenterOpen],
  );

  const handleToggleTimerShortcut = useCallback(
    (e: KeyboardEvent) => {
      const shouldSpacebarToggleTimer =
        SHORTCUT_KEYS.SPACEBAR.includes(e.key) &&
        document.activeElement === document.body;

      if (shouldSpacebarToggleTimer) {
        e.preventDefault();
        isTimerRunning ? pause() : play();
      }

      if (SHORTCUT_KEYS.TOGGLE_TIMER.includes(e.key)) {
        e.preventDefault();
        isTimerRunning ? pause() : play();
      }
    },
    [isTimerRunning, play, pause],
  );

  const handleSwitchActivityShortcut = useCallback(
    (e: KeyboardEvent) => {
      if (SHORTCUT_KEYS.SWITCH_ACTIVITY_LEFT.includes(e.key)) {
        e.preventDefault();
        changeCurrentActivity("left");
      }

      if (SHORTCUT_KEYS.SWITCH_ACTIVITY_RIGHT.includes(e.key)) {
        e.preventDefault();
        changeCurrentActivity("right");
      }
    },
    [changeCurrentActivity],
  );

  useEffect(() => {
    if (isAnyMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent switching activities instead of triggering the command center
      if (handleCommandCenterShortcut(e)) return;

      handleToggleTimerShortcut(e);
      handleSwitchActivityShortcut(e);
      handleWhiteNoiseMenuShortcut(e);
      handleSettingsMenuShortcut(e);
      handleHelpModalShortcut(e);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [
    handleCommandCenterShortcut,
    handleToggleTimerShortcut,
    handleSwitchActivityShortcut,
    handleWhiteNoiseMenuShortcut,
    handleSettingsMenuShortcut,
    handleHelpModalShortcut,
    isAnyMenuOpen,
  ]);

  return { isCommandCenterOpen, setIsCommandCenterOpen };
}
