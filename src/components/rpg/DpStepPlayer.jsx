import { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';

/**
 * Controlador interativo passo a passo para o modo Raio-X PA.
 * currentStep === -1 indica visualização completa (tabela cheia + backtracking).
 * currentStep >= 0 indica o passo atual sendo animado.
 */
export default function DpStepPlayer({
  steps = [],
  currentStep,
  onStepChange,
  recurrence,
  complexity,
}) {
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying) return undefined;
    if (steps.length === 0) {
      setIsPlaying(false);
      return undefined;
    }

    const timer = setInterval(() => {
      onStepChange((prev) => {
        if (prev < 0) return 0;
        if (prev + 1 >= steps.length) {
          setIsPlaying(false);
          return -1;
        }
        return prev + 1;
      });
    }, 600);

    return () => clearInterval(timer);
  }, [isPlaying, steps.length, onStepChange]);

  // Para a reprodução se os passos mudarem (ex.: novo turno)
  useEffect(() => {
    setIsPlaying(false);
  }, [steps]);

  function handlePlayPause() {
    if (steps.length === 0) return;
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (currentStep < 0 || currentStep >= steps.length - 1) {
        onStepChange(0);
      }
      setIsPlaying(true);
    }
  }

  function handlePrev() {
    setIsPlaying(false);
    if (currentStep < 0) {
      onStepChange(Math.max(0, steps.length - 1));
    } else if (currentStep > 0) {
      onStepChange(currentStep - 1);
    }
  }

  function handleNext() {
    setIsPlaying(false);
    if (currentStep < 0) {
      onStepChange(0);
    } else if (currentStep + 1 < steps.length) {
      onStepChange(currentStep + 1);
    } else {
      onStepChange(-1);
    }
  }

  const activeStepObj =
    currentStep >= 0 && currentStep < steps.length ? steps[currentStep] : null;

  return (
    <div className="dp-player">
      <div className="dp-formula-bar">
        <div className="dp-recurrence mono">{recurrence}</div>
        <span className="dp-complexity-badge mono">{complexity}</span>
      </div>

      {steps.length > 0 && (
        <div className="dp-controls-row">
          <div className="dp-controls-btns">
            <button
              type="button"
              className="btn btn-dark btn-sm"
              onClick={() => {
                setIsPlaying(false);
                onStepChange(0);
              }}
              title="Reiniciar animação do passo 1"
            >
              <RotateCcw size={13} />
            </button>
            <button
              type="button"
              className="btn btn-dark btn-sm"
              onClick={handlePrev}
              disabled={currentStep === 0}
              title="Passo anterior"
            >
              <SkipBack size={13} />
            </button>
            <button
              type="button"
              className="btn btn-arcane btn-sm"
              onClick={handlePlayPause}
              title={isPlaying ? 'Pausar animação' : 'Animar preenchimento DP'}
            >
              {isPlaying ? <Pause size={13} /> : <Play size={13} />}
              <span>{isPlaying ? 'Pausar' : 'Animar DP'}</span>
            </button>
            <button
              type="button"
              className="btn btn-dark btn-sm"
              onClick={handleNext}
              title="Próximo passo"
            >
              <SkipForward size={13} />
            </button>
            <button
              type="button"
              className={`btn btn-sm ${currentStep === -1 ? 'btn-gold' : 'btn-dark'}`}
              onClick={() => {
                setIsPlaying(false);
                onStepChange(-1);
              }}
              title="Mostrar solução final e backtracking"
            >
              <CheckCircle2 size={13} />
              <span>Final</span>
            </button>
          </div>

          <span className="mono dp-step-counter">
            {currentStep === -1
              ? `Solução completa (${steps.length} passos)`
              : `Passo ${currentStep + 1} / ${steps.length}`}
          </span>
        </div>
      )}

      {activeStepObj && (
        <div className="dp-step-explanation">{activeStepObj.explanation}</div>
      )}
    </div>
  );
}
