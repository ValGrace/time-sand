
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type SettingsDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  workMinutes: number;
  breakMinutes: number;
  longBreakMinutes: number;
  pomodorosUntilLongBreak: number;
  onSave: (settings: {work: number, break: number, longBreak: number, cycle: number}) => void;
};

const SettingsDialog = ({
  isOpen,
  onOpenChange,
  workMinutes,
  breakMinutes,
  longBreakMinutes,
  pomodorosUntilLongBreak,
  onSave,
}: SettingsDialogProps) => {
  const [work, setWork] = useState(workMinutes);
  const [breakTime, setBreakTime] = useState(breakMinutes);
  const [longBreak, setLongBreak] = useState(longBreakMinutes);
  const [cycle, setCycle] = useState(pomodorosUntilLongBreak);


  useEffect(() => {
    setWork(workMinutes);
    setBreakTime(breakMinutes);
    setLongBreak(longBreakMinutes);
    setCycle(pomodorosUntilLongBreak);
  }, [workMinutes, breakMinutes, longBreakMinutes, pomodorosUntilLongBreak, isOpen]);

  const handleSave = () => {
    const newWork = Math.max(1, Math.min(work, 120));
    const newBreak = Math.max(1, Math.min(breakTime, 60));
    const newLongBreak = Math.max(1, Math.min(longBreak, 120));
    const newCycle = Math.max(1, Math.min(cycle, 10));

    onSave({work: newWork, break: newBreak, longBreak: newLongBreak, cycle: newCycle});
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Timer Settings</DialogTitle>
          <DialogDescription>
            Adjust your focus and break intervals.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="work-minutes" className="text-right">
              Pomodoro
            </Label>
            <Input
              id="work-minutes"
              type="number"
              value={work}
              onChange={(e) => setWork(parseInt(e.target.value, 10) || 0)}
              className="col-span-3"
              min="1"
              max="120"
            />
            <span className="col-start-2 col-span-3 text-xs text-muted-foreground">Minutes (1-120)</span>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="break-minutes" className="text-right">
              Short Break
            </Label>
            <Input
              id="break-minutes"
              type="number"
              value={breakTime}
              onChange={(e) => setBreakTime(parseInt(e.target.value, 10) || 0)}
              className="col-span-3"
              min="1"
              max="60"
            />
            <span className="col-start-2 col-span-3 text-xs text-muted-foreground">Minutes (1-60)</span>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="long-break-minutes" className="text-right">
              Long Break
            </Label>
            <Input
              id="long-break-minutes"
              type="number"
              value={longBreak}
              onChange={(e) => setLongBreak(parseInt(e.target.value, 10) || 0)}
              className="col-span-3"
              min="1"
              max="120"
            />
            <span className="col-start-2 col-span-3 text-xs text-muted-foreground">Minutes (1-120)</span>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="cycle-count" className="text-right">
              Cycle
            </Label>
            <Input
              id="cycle-count"
              type="number"
              value={cycle}
              onChange={(e) => setCycle(parseInt(e.target.value, 10) || 0)}
              className="col-span-3"
              min="1"
              max="10"
            />
            <span className="col-start-2 col-span-3 text-xs text-muted-foreground">Pomodoros until long break (1-10)</span>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSave}>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SettingsDialog;
