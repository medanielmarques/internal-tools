"use client";

import { Clock } from "@phosphor-icons/react";
import { useCallback, useEffect } from "react";
import { useTimer } from "@/app/pomodoro/components/timer/timer-store";
import { ACTIVITY_DURATION } from "@/app/pomodoro/lib/constants";
import { useLocalStorageSettings } from "@/app/pomodoro/lib/use-local-storage-settings";
import { Button } from "@/components/ui/button";

export function DevModeTimer() {
  const timer = useTimer();
  const { setLocalStorageSettings } = useLocalStorageSettings();

  const getActivityDuration =
    timer === ACTIVITY_DURATION.DEV.pomodoro
      ? ACTIVITY_DURATION.PROD
      : ACTIVITY_DURATION.DEV;

  const handleDevModeTimer = useCallback(() => {
    setLocalStorageSettings((current) => ({
      ...current,
      activityDuration: getActivityDuration,
    }));
  }, [getActivityDuration, setLocalStorageSettings]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "d") {
        e.preventDefault();
        handleDevModeTimer();
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [handleDevModeTimer]);

  return (
    <Button variant="ghost" size="icon" onClick={handleDevModeTimer}>
      <Clock className="h-6 w-6" />
    </Button>
  );
}
