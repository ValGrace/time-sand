
"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Play, Pause, RotateCcw, Settings, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import SettingsDialog from "@/components/settings-dialog";
// import { getPersonalizedEncouragement } from "@/ai/flows/personalized-encouragement";
import { cn } from "@/lib/utils";
import Hourglass from "@/components/hourglass";

type TimerMode = "work" | "break" | "longBreak";

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

export default function Home() {
  const [workMinutes, setWorkMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [longBreakMinutes, setLongBreakMinutes] = useState(15);
  const [pomodorosUntilLongBreak, setPomodorosUntilLongBreak] = useState(4);
  
  const [mode, setMode] = useState<TimerMode>("work");
  const [timeRemaining, setTimeRemaining] = useState(workMinutes * 60);
  const [isActive, setIsActive] = useState(false);
  const [resetCount, setResetCount] = useState(0);
  const [pomodoroCount, setPomodoroCount] = useState(0);
  const [isSettingsOpen, setSettingsOpen] = useState(false);
  const { toast } = useToast();

  const totalDuration = useMemo(() => {
    switch(mode) {
      case "work": return workMinutes * 60;
      case "break": return breakMinutes * 60;
      case "longBreak": return longBreakMinutes * 60;
    }
  }, [mode, workMinutes, breakMinutes, longBreakMinutes]);

  useEffect(() => {
    try {
      const savedWork = localStorage.getItem("time-sands-work");
      const savedBreak = localStorage.getItem("time-sands-break");
      const savedLongBreak = localStorage.getItem("time-sands-long-break");
      const savedCycle = localStorage.getItem("time-sands-cycle");

      const initialWork = savedWork ? parseInt(savedWork, 10) : 25;
      const initialBreak = savedBreak ? parseInt(savedBreak, 10) : 5;
      const initialLongBreak = savedLongBreak ? parseInt(savedLongBreak, 10) : 15;
      const initialCycle = savedCycle ? parseInt(savedCycle, 10) : 4;
      
      setWorkMinutes(initialWork);
      setBreakMinutes(initialBreak);
      setLongBreakMinutes(initialLongBreak);
      setPomodorosUntilLongBreak(initialCycle);
      setTimeRemaining(initialWork * 60);
    } catch (error) {
      console.error("Could not read from localStorage", error);
    }
  }, []);

  const switchMode = useCallback((forceMode?: TimerMode) => {
    setIsActive(false);
    setResetCount(0);

    if (forceMode) {
      setMode(forceMode);
      return;
    }

    if (mode === 'work') {
      const newPomodoroCount = pomodoroCount + 1;
      setPomodoroCount(newPomodoroCount);
      if (newPomodoroCount % pomodorosUntilLongBreak === 0) {
        setMode('longBreak');
      } else {
        setMode('break');
      }
    } else {
      setMode('work');
    }
  }, [mode, pomodoroCount, pomodorosUntilLongBreak]);

  useEffect(() => {
    let nextDuration: number;
    let toastTitle: string;
    let toastDescription: string;
    switch(mode) {
      case 'work':
        nextDuration = workMinutes * 60;
        toastTitle = "Time to focus!";
        toastDescription = `Let's get some work done for ${workMinutes} minutes.`;
        break;
      case 'break':
        nextDuration = breakMinutes * 60;
        toastTitle = "Time for a short break!";
        toastDescription = `Take a ${breakMinutes}-minute break. You've earned it!`;
        break;
      case 'longBreak':
        nextDuration = longBreakMinutes * 60;
        toastTitle = "Time for a long break!";
        toastDescription = `Relax for ${longBreakMinutes} minutes. Great job!`;
        break;
    }
    setTimeRemaining(nextDuration);
    if(isActive) { // only show toast if timer was running
      toast({ title: toastTitle, description: toastDescription });
    }
  }, [mode, workMinutes, breakMinutes, longBreakMinutes, toast]);


  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((t) => t - 1);
      }, 1000);
    } else if (isActive && timeRemaining <= 0) {
      switchMode();
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeRemaining, switchMode]);

  const toggleTimer = () => {
    setIsActive((prev) => !prev);
  };

  // const resetTimer = useCallback(async () => {
  //   setIsActive(false);
  //   setTimeRemaining(totalDuration);
    
  //   const newResetCount = resetCount + 1;
  //   setResetCount(newResetCount);

  //   if (newResetCount > 2) {
  //     toast({
  //       title: "Just a moment...",
  //       description: "Checking in on your focus.",
  //     });
  //     try {
  //       const encouragement = await getPersonalizedEncouragement({ resetCount: newResetCount });
  //       if (encouragement.shouldEncourage) {
  //         toast({
  //           title: "A little boost!",
  //           description: encouragement.message,
  //         });
  //       }
  //     } catch (error) {
  //       console.error("Failed to get encouragement:", error);
  //       toast({
  //         variant: "destructive",
  //         title: "Oops!",
  //         description: "Could not get encouragement message.",
  //       });
  //     }
  //   }
  // }, [resetCount, totalDuration, toast]);

  const handleSettingsSave = (settings: {work: number, break: number, longBreak: number, cycle: number}) => {
    setWorkMinutes(settings.work);
    setBreakMinutes(settings.break);
    setLongBreakMinutes(settings.longBreak);
    setPomodorosUntilLongBreak(settings.cycle);

    try {
      localStorage.setItem("time-sands-work", String(settings.work));
      localStorage.setItem("time-sands-break", String(settings.break));
      localStorage.setItem("time-sands-long-break", String(settings.longBreak));
      localStorage.setItem("time-sands-cycle", String(settings.cycle));
    } catch (error) {
      console.error("Could not write to localStorage", error);
    }
    
    setMode('work');
    setIsActive(false);
    setSettingsOpen(false);
    toast({
      title: "Settings Saved!",
      description: `New settings have been applied.`,
    });
  };
  
  const progress = 1 - timeRemaining / totalDuration;

  const backgroundClass = {
    work: "bg-red-500/10",
    break: "bg-primary/10",
    longBreak: "bg-green-500/10",
  }[mode];

  return (
    <>
      <main className={cn("flex flex-col items-center justify-center min-h-screen p-4 text-center transition-colors duration-500", backgroundClass)}>
        <div className="absolute top-4 right-4">
           <Button
            variant="ghost"
            size="icon"
            onClick={() => setSettingsOpen(true)}
            aria-label="Open Settings"
          >
            <Settings className="w-6 h-6" />
          </Button>
        </div>

        <div className="flex gap-4 mb-8">
            <Button variant={mode === 'work' ? "secondary" : "ghost"} onClick={() => switchMode('work')}>Pomodoro</Button>
            <Button variant={mode === 'break' ? "secondary" : "ghost"} onClick={() => switchMode('break')}>Short Break</Button>
            <Button variant={mode === 'longBreak' ? "secondary" : "ghost"} onClick={() => switchMode('longBreak')}>Long Break</Button>
        </div>
        
        <div className="relative mb-4 flex flex-col items-center justify-center">
            <Hourglass progress={progress} isBreak={mode !== 'work'} isActive={isActive} />
            <p className="absolute bottom-[-40px] text-6xl font-bold font-mono tracking-tighter text-foreground tabular-nums mt-4">
                {formatTime(timeRemaining)}
            </p>
        </div>


        <div className="flex items-center gap-4 mt-16">
          {/* <Button
            variant="ghost"
            size="icon"
            className="w-16 h-16 rounded-full"
            onClick={resetTimer}
            aria-label="Reset Timer"
          >
            <RotateCcw className="w-8 h-8" />
          </Button> */}
          <Button
            size="lg"
            className="w-40 h-16 rounded-full shadow-lg text-2xl"
            onClick={toggleTimer}
            aria-label={isActive ? "Pause Timer" : "Start Timer"}
          >
            {isActive ? (
              <Pause className="w-10 h-10" />
            ) : (
              <Play className="w-10 h-10" />
            )}
            {isActive ? "Pause" : "Start"}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="w-16 h-16 rounded-full"
            onClick={() => switchMode()}
            aria-label="Skip to next mode"
          >
            <SkipForward className="w-8 h-8" />
          </Button>
        </div>
        <p className="text-muted-foreground mt-8">
            Pomodoros completed today: {Math.floor(pomodoroCount / 2)}
        </p>
      </main>
      <SettingsDialog 
        isOpen={isSettingsOpen}
        onOpenChange={setSettingsOpen}
        workMinutes={workMinutes}
        breakMinutes={breakMinutes}
        longBreakMinutes={longBreakMinutes}
        pomodorosUntilLongBreak={pomodorosUntilLongBreak}
        onSave={handleSettingsSave}
      />
    </>
  );
}
