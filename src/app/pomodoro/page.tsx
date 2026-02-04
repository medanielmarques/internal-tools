"use client";

import { CommandCenter } from "@/app/pomodoro/components/command-center/command-center";
import { Header } from "@/app/pomodoro/components/header";
import { TimerSection } from "@/app/pomodoro/components/timer/timer";
import { useCountdown } from "@/app/pomodoro/components/timer/timer-utils";

export default function TimerPage() {
  useCountdown();

  return (
    <div className=" flex h-screen justify-center md:items-start">
      <div className="flex w-[600px] flex-col justify-between md:justify-start">
        <div className="flex h-screen flex-col justify-between">
          <div>
            <Header />
            <TimerSection />
          </div>

          <div className="mb-8 hidden md:flex-center">
            <CommandCenter />
          </div>
        </div>
      </div>
    </div>
  );
}
