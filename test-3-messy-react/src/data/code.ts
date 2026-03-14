export const MESSY_CODE = `interface WalletBalance {
  currency: string;
  amount: number;
  // ❌ Issue 2: missing 'blockchain' field
}
interface FormattedWalletBalance {
  currency: string;
  amount: number;
  formatted: string;
}

interface Props extends BoxProps {}

const WalletPage: React.FC<Props> = (props: Props) => {
  const { children, ...rest } = props; // ❌ Issue 9: children unused
  const balances = useWalletBalances();
  const prices = usePrices();

  // ❌ Issue 8: getPriority recreated on every render
  // ❌ Issue 6: parameter typed as 'any'
  const getPriority = (blockchain: any): number => {
    switch (blockchain) {
      case 'Osmosis':  return 100;
      case 'Ethereum': return 50;
      case 'Arbitrum': return 30;
      case 'Zilliqa':  return 20;
      case 'Neo':      return 20;
      default:         return -99;
    }
  };

  const sortedBalances = useMemo(() => {
    return balances
      .filter((balance: WalletBalance) => {
        const balancePriority = getPriority(balance.blockchain);
        // ❌ Issue 1: lhsPriority is not defined (should be balancePriority)
        if (lhsPriority > -99) {
          // ❌ Issue 3: filter logic inverted — keeps amount <= 0
          if (balance.amount <= 0) {
            return true;
          }
        }
        return false;
      })
      .sort((lhs: WalletBalance, rhs: WalletBalance) => {
        const leftPriority  = getPriority(lhs.blockchain);
        const rightPriority = getPriority(rhs.blockchain);
        if (leftPriority > rightPriority) {
          return -1;
        } else if (rightPriority > leftPriority) {
          return 1;
        }
        // ❌ Issue 10: implicit return undefined when equal
      });
  // ❌ Issue 4: prices in deps but never used inside
  }, [balances, prices]);

  // ❌ Issue 5: formattedBalances computed but never used
  const formattedBalances = sortedBalances.map((balance: WalletBalance) => {
    return {
      ...balance,
      formatted: balance.amount.toFixed(),
    };
  });

  // Maps over sortedBalances — balance.formatted is undefined here!
  const rows = sortedBalances.map(
    (balance: FormattedWalletBalance, index: number) => {
      const usdValue = prices[balance.currency] * balance.amount;
      return (
        <WalletRow
          className={classes.row}
          key={index}              // ❌ Issue 7: index as key
          amount={balance.amount}
          usdValue={usdValue}
          formattedAmount={balance.formatted}  // ← undefined!
        />
      );
    },
  );

  return <div {...rest}>{rows}</div>;
};`;

export const CLEAN_CODE = `// ✅ Issue 6 & 8: typed as string, defined at module scope
const BLOCKCHAIN_PRIORITY: Record<string, number> = {
  Osmosis:  100,
  Ethereum:  50,
  Arbitrum:  30,
  Zilliqa:   20,
  Neo:       20,
};

function getPriority(blockchain: string): number {
  return BLOCKCHAIN_PRIORITY[blockchain] ?? -99;
}

// ✅ Issue 2: added 'blockchain' field
interface WalletBalance {
  currency: string;
  amount: number;
  blockchain: string;
}

interface FormattedWalletBalance extends WalletBalance {
  formatted: string;
}

interface Props extends BoxProps {}

const WalletPage: React.FC<Props> = (props: Props) => {
  // ✅ Issue 9: children removed (not rendered)
  const { ...rest } = props;
  const balances = useWalletBalances();
  const prices = usePrices();

  const sortedBalances = useMemo((): FormattedWalletBalance[] => {
    return balances
      .filter((balance: WalletBalance) => {
        const priority = getPriority(balance.blockchain);
        // ✅ Issue 1: use 'priority', not undefined 'lhsPriority'
        // ✅ Issue 3: keep positive balances
        return priority > -99 && balance.amount > 0;
      })
      .sort((lhs: WalletBalance, rhs: WalletBalance) => {
        // ✅ Issue 10: arithmetic handles equal case (returns 0)
        return getPriority(rhs.blockchain) - getPriority(lhs.blockchain);
      })
      // ✅ Issue 5: merge formattedBalances into this pipeline
      .map((balance: WalletBalance): FormattedWalletBalance => ({
        ...balance,
        formatted: balance.amount.toFixed(2),
      }));
  // ✅ Issue 4: prices removed from deps (not used inside)
  }, [balances]);

  const rows = sortedBalances.map((balance: FormattedWalletBalance) => {
    const usdValue = (prices[balance.currency] ?? 0) * balance.amount;
    return (
      <WalletRow
        className={classes.row}
        key={balance.currency}   // ✅ Issue 7: stable, unique key
        amount={balance.amount}
        usdValue={usdValue}
        formattedAmount={balance.formatted}  // ← always defined ✅
      />
    );
  });

  return <div {...rest}>{rows}</div>;
};`;
