
import React, { useState } from 'react';
import { WindowFrame } from '../WindowFrame';

const buttonClasses = "bg-slate-700 hover:bg-slate-600 text-slate-100 font-bold py-4 rounded-md text-xl transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500";
const operatorButtonClasses = "bg-indigo-600 hover:bg-indigo-500 text-white";
const zeroButtonClasses = "col-span-2";
const equalsButtonClasses = "bg-cyan-600 hover:bg-cyan-500";

export const CalculatorApp: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [display, setDisplay] = useState('0');
  const [currentValue, setCurrentValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  const handleDigitClick = (digit: string) => {
    if (waitingForOperand) {
      setDisplay(digit);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === '0' ? digit : display + digit);
    }
  };

  const handleOperatorClick = (nextOperator: string) => {
      const inputValue = parseFloat(display);

      if (currentValue === null) {
          setCurrentValue(inputValue);
      } else if (operator) {
          const result = calculate(currentValue, inputValue, operator);
          setCurrentValue(result);
          setDisplay(String(result));
      }
      
      setWaitingForOperand(true);
      setOperator(nextOperator);
  };

  const calculate = (firstOperand: number, secondOperand: number, op: string): number => {
      switch (op) {
          case '+': return firstOperand + secondOperand;
          case '-': return firstOperand - secondOperand;
          case '*': return firstOperand * secondOperand;
          case '/': return firstOperand / secondOperand;
          default: return secondOperand;
      }
  };

  const handleEqualsClick = () => {
      if (operator && currentValue !== null) {
          const inputValue = parseFloat(display);
          const result = calculate(currentValue, inputValue, operator);
          setDisplay(String(result));
          setCurrentValue(null);
          setOperator(null);
          setWaitingForOperand(false);
      }
  };
  
  const handleClear = () => {
    setDisplay('0');
    setCurrentValue(null);
    setOperator(null);
    setWaitingForOperand(false);
  };
  
  const handleDecimalClick = () => {
      if (!display.includes('.')) {
          setDisplay(display + '.');
      }
  };

  return (
    <WindowFrame title="Calculator" onClose={onClose} className="max-w-xs">
      <div className="bg-slate-900 p-4 rounded-md">
        <div className="bg-slate-950 text-white text-right text-4xl font-mono p-4 rounded-md mb-4 break-all">
          {display}
        </div>
        <div className="grid grid-cols-4 gap-2">
          <button onClick={handleClear} className={`${buttonClasses} col-span-2 bg-slate-600 hover:bg-slate-500`}>AC</button>
          <button onClick={() => handleOperatorClick('/')} className={`${buttonClasses} ${operatorButtonClasses}`}>÷</button>
          <button onClick={() => handleOperatorClick('*')} className={`${buttonClasses} ${operatorButtonClasses}`}>×</button>

          <button onClick={() => handleDigitClick('7')} className={buttonClasses}>7</button>
          <button onClick={() => handleDigitClick('8')} className={buttonClasses}>8</button>
          <button onClick={() => handleDigitClick('9')} className={buttonClasses}>9</button>
          <button onClick={() => handleOperatorClick('-')} className={`${buttonClasses} ${operatorButtonClasses}`}>−</button>

          <button onClick={() => handleDigitClick('4')} className={buttonClasses}>4</button>
          <button onClick={() => handleDigitClick('5')} className={buttonClasses}>5</button>
          <button onClick={() => handleDigitClick('6')} className={buttonClasses}>6</button>
          <button onClick={() => handleOperatorClick('+')} className={`${buttonClasses} ${operatorButtonClasses}`}>+</button>

          <button onClick={() => handleDigitClick('1')} className={buttonClasses}>1</button>
          <button onClick={() => handleDigitClick('2')} className={buttonClasses}>2</button>
          <button onClick={() => handleDigitClick('3')} className={buttonClasses}>3</button>
          <button onClick={handleEqualsClick} className={`${buttonClasses} ${equalsButtonClasses} row-span-2`}>=</button>

          <button onClick={() => handleDigitClick('0')} className={`${buttonClasses} ${zeroButtonClasses}`}>0</button>
          <button onClick={handleDecimalClick} className={buttonClasses}>.</button>
        </div>
      </div>
    </WindowFrame>
  );
};
