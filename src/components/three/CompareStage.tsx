import type { CompareRound, FioreMood } from '../../types';
import { CritterModel } from './Critters';
import { FioreAvatar } from './FioreAvatar';

interface CompareStageProps {
  round: CompareRound;
  matched: boolean;
  isNightMode: boolean;
  fioreMood: FioreMood;
  holdingUmbrella?: boolean;
  onTapFiore: () => void;
  onTapChoice: (side: 'left' | 'right') => void;
}

export function CompareStage({
  round,
  matched,
  isNightMode,
  fioreMood,
  holdingUmbrella = false,
  onTapFiore,
  onTapChoice,
}: CompareStageProps) {
  const leftMatched = matched && round.correctSide === 'left';
  const rightMatched = matched && round.correctSide === 'right';

  return (
    <group>
      <FioreAvatar
        position={[0, 0, -1.15]}
        rotationY={0}
        mood={isNightMode ? 'sleepy' : matched ? 'celebrate' : fioreMood}
        holdingUmbrella={holdingUmbrella}
        onTap={onTapFiore}
      />

      {/* Left Comparison Critter */}
      <CritterModel
        critterId={round.left.critterId}
        position={[-1.35, 0, 0.55]}
        rotationY={0.22}
        scale={round.left.scale}
        action={isNightMode ? 'sleepy' : leftMatched ? 'react' : 'idle'}
        highlight={leftMatched}
        onTap={() => onTapChoice('left')}
      />

      {/* Right Comparison Critter */}
      <CritterModel
        critterId={round.right.critterId}
        position={[1.35, 0, 0.55]}
        rotationY={-0.22}
        scale={round.right.scale}
        action={isNightMode ? 'sleepy' : rightMatched ? 'react' : 'idle'}
        highlight={rightMatched}
        onTap={() => onTapChoice('right')}
      />
    </group>
  );
}
