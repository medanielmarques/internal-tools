import NextHead from "next/head";
import { DevModeTimer } from "@/app/pomodoro/components/dev-mode-timer";
import { SettingsMenu } from "@/app/pomodoro/components/settings-menu/settings-menu";
import {
  useCurrentActivity,
  useFormattedTimer,
} from "@/app/pomodoro/components/timer/timer-store";
import { formatActivityName } from "@/app/pomodoro/components/timer/timer-utils";
import { WhiteNoiseMenu } from "@/app/pomodoro/components/white-noise/white-noise-menu";

export function Header() {
  return (
    <>
      <TabTitleTimer />

      <div className="flex justify-between p-5">
        <div className="flex items-center gap-4">
          <SettingsMenu />
          <WhiteNoiseMenu />

          {process.env.NODE_ENV === "development" && <DevModeTimer />}
        </div>
      </div>
    </>
  );
}

function TabTitleTimer() {
  const currentActivity = useCurrentActivity();
  const timer = useFormattedTimer(true);

  const title = `${timer} - Toki - ${formatActivityName(currentActivity)}`;

  return (
    <NextHead>
      <title>{title}</title>
    </NextHead>
  );
}
