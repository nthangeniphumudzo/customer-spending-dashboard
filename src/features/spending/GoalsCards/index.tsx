import { Goal } from '@/types';
import { useCurrencyStore } from '@/store/useCurrencyStore';
import {
  GoalsGrid,
  GoalCard,
  GoalHeader,
  GoalName,
  GoalProgress,
  ProgressBar,
  ProgressFill,
  GoalAmounts,
  CurrentAmount,
  TargetAmount,
} from './styles';

interface GoalsCardsProps {
  goals: Goal[];
}

export default function GoalsCards({ goals }: GoalsCardsProps) {
  const { formatCurrency } = useCurrencyStore();

  if (goals.length === 0) {
    return null;
  }

  return (
    <GoalsGrid>
      {goals.map((goal, index) => (
        <GoalCard key={index}>
          <GoalHeader>
            <GoalName>{goal.name}</GoalName>
            <GoalProgress>{goal.progress.toFixed(0)}%</GoalProgress>
          </GoalHeader>
          <ProgressBar>
            <ProgressFill $progress={goal.progress} />
          </ProgressBar>
          <GoalAmounts>
            <CurrentAmount>{formatCurrency(goal.current)}</CurrentAmount>
            <TargetAmount>of {formatCurrency(goal.target)}</TargetAmount>
          </GoalAmounts>
        </GoalCard>
      ))}
    </GoalsGrid>
  );
}
