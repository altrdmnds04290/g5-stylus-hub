import { useState } from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface CalculatorProps {
  onClose: () => void;
}

const Calculator = ({ onClose }: CalculatorProps) => {
  const [display, setDisplay] = useState("0");
  const [prev, setPrev] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [fresh, setFresh] = useState(true);

  const input = (val: string) => {
    if (fresh) {
      setDisplay(val === "." ? "0." : val);
      setFresh(false);
    } else {
      if (val === "." && display.includes(".")) return;
      setDisplay(display + val);
    }
  };

  const operate = (nextOp: string) => {
    const current = parseFloat(display);
    if (prev !== null && op) {
      const result =
        op === "+" ? prev + current :
        op === "-" ? prev - current :
        op === "×" ? prev * current :
        op === "÷" && current !== 0 ? prev / current : current;
      setDisplay(String(result));
      setPrev(result);
    } else {
      setPrev(current);
    }
    setOp(nextOp);
    setFresh(true);
  };

  const equals = () => {
    if (prev === null || !op) return;
    operate("=");
    setOp(null);
  };

  const clear = () => {
    setDisplay("0");
    setPrev(null);
    setOp(null);
    setFresh(true);
  };

  const buttons = [
    ["C", "±", "%", "÷"],
    ["7", "8", "9", "×"],
    ["4", "5", "6", "-"],
    ["1", "2", "3", "+"],
    ["0", ".", "="],
  ];

  const handlePress = (btn: string) => {
    if (btn === "C") clear();
    else if (btn === "±") setDisplay(String(-parseFloat(display)));
    else if (btn === "%") setDisplay(String(parseFloat(display) / 100));
    else if (["+", "-", "×", "÷"].includes(btn)) operate(btn);
    else if (btn === "=") equals();
    else input(btn);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-sm flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h2 className="text-primary text-glow font-bold">Calculator</h2>
        <Button variant="ghost" size="icon" onClick={onClose}><X className="w-5 h-5" /></Button>
      </div>
      <div className="flex-1 flex flex-col justify-end p-4">
        <div className="text-right mb-4">
          <p className="text-xs text-muted-foreground h-5">{prev !== null && op ? `${prev} ${op}` : ""}</p>
          <p className="text-4xl font-mono text-foreground truncate">{display}</p>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {buttons.flat().map((btn) => (
            <Button
              key={btn}
              onClick={() => handlePress(btn)}
              variant={["+", "-", "×", "÷", "="].includes(btn) ? "default" : btn === "C" ? "destructive" : "outline"}
              className={`h-14 text-lg font-mono ${btn === "0" ? "col-span-2" : ""} ${
                ["+", "-", "×", "÷", "="].includes(btn) ? "glow-primary" : ""
              }`}
            >
              {btn}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Calculator;
