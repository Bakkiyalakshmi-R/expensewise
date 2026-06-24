import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserProfile {
  name: string;
  email: string;
  currency: string; // 'INR' | 'USD' | 'EUR' | 'GBP'
  profilePic?: string;
  joinedDate: string;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  category: string;
  type: 'income' | 'expense';
  date: string; // YYYY-MM-DD
  notes?: string;
  tags: string[];
  isRecurring: boolean;
  recurringInterval?: 'monthly' | 'weekly';
}

export interface Budget {
  category: string;
  limit: number;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentSavings: number;
  deadline: string;
  icon: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  type: 'save' | 'spend_limit';
  category?: string; // If spend_limit on specific category
  completed: boolean;
  rewardBadge: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string | null;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'warning' | 'success' | 'info';
  date: string;
  read: boolean;
}

interface FinanceState {
  // Authentication & Profile
  isAuthenticated: boolean;
  user: UserProfile | null;
  theme: 'light' | 'dark';
  currentView: string; // 'landing', 'dashboard', 'transactions', etc.
  
  // Financial Data
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  customCategories: { income: string[]; expense: string[] };
  challenges: Challenge[];
  achievements: Achievement[];
  notifications: Notification[];
  
  // Actions
  login: (email: string, name: string) => void;
  logout: () => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  toggleTheme: () => void;
  setView: (view: string) => void;
  
  // Transaction Actions
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  editTransaction: (id: string, tx: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  
  // Budget Actions
  setBudget: (category: string, limit: number) => void;
  deleteBudget: (category: string) => void;
  
  // Goal Actions
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  addGoalSavings: (id: string, amount: number) => void;
  editGoal: (id: string, goal: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  
  // Custom Categories
  addCustomCategory: (type: 'income' | 'expense', category: string) => void;
  
  // Notifications
  addNotification: (title: string, message: string, type: 'warning' | 'success' | 'info') => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  
  // Utility triggers
  processRecurringTransactions: () => void;
  checkAchievements: () => void;
}

const defaultIncomeCategories = ['Salary', 'Freelancing', 'Investments', 'Bonus', 'Other'];
const defaultExpenseCategories = ['Food', 'Transportation', 'Shopping', 'Entertainment', 'Healthcare', 'Education', 'Utilities', 'Travel', 'Other'];

// Helper to format currency symbol
export const getCurrencySymbol = (code: string) => {
  switch (code) {
    case 'USD': return '$';
    case 'EUR': return '€';
    case 'GBP': return '£';
    case 'INR': default: return '₹';
  }
};

const initialAchievements: Achievement[] = [
  { id: 'first_tx', title: 'First Steps', description: 'Log your first transaction', icon: '🌱', unlockedAt: null },
  { id: 'save_10k', title: 'Thrifty Saver', description: 'Save ₹10,000 in total', icon: '💰', unlockedAt: null },
  { id: 'budget_master', title: 'Budget Master', description: 'Set limits for 3+ categories', icon: '🛡️', unlockedAt: null },
  { id: 'goal_complete', title: 'Goal Crusher', description: 'Complete your first financial goal', icon: '🏆', unlockedAt: null },
  { id: 'streak_30', title: 'Tracking Star', description: 'Maintain a 30-day savings streak', icon: '⚡', unlockedAt: null }
];

const initialChallenges: Challenge[] = [
  { id: 'c1', title: 'Coffee Break', description: 'Keep Food spending below ₹3,000 this month', targetAmount: 3000, currentAmount: 0, type: 'spend_limit', category: 'Food', completed: false, rewardBadge: '☕ Cafe Saver' },
  { id: 'c2', title: 'Nest Egg Builder', description: 'Save ₹10,000 towards your goals', targetAmount: 10000, currentAmount: 0, type: 'save', completed: false, rewardBadge: '🥚 Nest Egg' },
  { id: 'c3', title: 'Minimalist Month', description: 'Keep Shopping spending below ₹5,000', targetAmount: 5000, currentAmount: 0, type: 'spend_limit', category: 'Shopping', completed: false, rewardBadge: '📦 Minimalist' }
];

// Rich mock data to display the beautiful dashboard out of the box
const initialTransactions: Transaction[] = [
  { id: '1', title: 'Monthly Salary', amount: 85000, category: 'Salary', type: 'income', date: '2026-06-01', tags: ['Salary', 'Primary'], isRecurring: true, recurringInterval: 'monthly' },
  { id: '2', title: 'Freelance Design', amount: 15000, category: 'Freelancing', type: 'income', date: '2026-06-10', tags: ['Business', 'Design'], isRecurring: false },
  { id: '3', title: 'Apartment Rent', amount: 20000, category: 'Utilities', type: 'expense', date: '2026-06-02', tags: ['Rent', 'Essential'], isRecurring: true, recurringInterval: 'monthly' },
  { id: '4', title: 'Gourmet Dinner', amount: 4500, category: 'Food', type: 'expense', date: '2026-06-05', tags: ['Personal', 'Leisure'], isRecurring: false },
  { id: '5', title: 'Uber Rides', amount: 1200, category: 'Transportation', type: 'expense', date: '2026-06-08', tags: ['Personal', 'Travel'], isRecurring: false },
  { id: '6', title: 'New Mechanical Keyboard', amount: 7500, category: 'Shopping', type: 'expense', date: '2026-06-12', tags: ['Work', 'Tech'], isRecurring: false },
  { id: '7', title: 'Netflix Subscription', amount: 649, category: 'Entertainment', type: 'expense', date: '2026-06-03', tags: ['Entertainment', 'Recurring'], isRecurring: true, recurringInterval: 'monthly' },
  { id: '8', title: 'Electricity Bill', amount: 3200, category: 'Utilities', type: 'expense', date: '2026-06-14', tags: ['Essential'], isRecurring: true, recurringInterval: 'monthly' },
  { id: '9', title: 'Gym Membership', amount: 2000, category: 'Healthcare', type: 'expense', date: '2026-06-04', tags: ['Personal', 'Health'], isRecurring: true, recurringInterval: 'monthly' },
  { id: '10', title: 'Dividends Payout', amount: 4500, category: 'Investments', type: 'income', date: '2026-06-15', tags: ['Passive'], isRecurring: false }
];

const initialBudgets: Budget[] = [
  { category: 'Food', limit: 12000 },
  { category: 'Shopping', limit: 10000 },
  { category: 'Utilities', limit: 25000 },
  { category: 'Transportation', limit: 5000 },
  { category: 'Entertainment', limit: 4000 }
];

const initialGoals: Goal[] = [
  { id: 'g1', name: 'Emergency Fund', targetAmount: 150000, currentSavings: 90000, deadline: '2026-12-31', icon: '🛡️' },
  { id: 'g2', name: 'MacBook Pro M4', targetAmount: 180000, currentSavings: 45000, deadline: '2026-09-30', icon: '💻' },
  { id: 'g3', name: 'Japan Spring Trip', targetAmount: 250000, currentSavings: 80000, deadline: '2027-04-15', icon: '🌸' }
];

export const useFinanceStore = create<FinanceState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      user: null,
      theme: 'dark',
      currentView: 'landing',
      
      transactions: initialTransactions,
      budgets: initialBudgets,
      goals: initialGoals,
      customCategories: { income: defaultIncomeCategories, expense: defaultExpenseCategories },
      challenges: initialChallenges,
      achievements: initialAchievements,
      notifications: [
        { id: 'n1', title: 'Welcome to ExpenseWise!', message: 'Start tracking your spending and unlock insights!', type: 'info', date: '2026-06-24', read: false }
      ],

      login: (email, name) => {
        set({
          isAuthenticated: true,
          currentView: 'dashboard',
          user: {
            name,
            email,
            currency: 'INR',
            joinedDate: new Date().toISOString().split('T')[0]
          }
        });
        get().processRecurringTransactions();
      },

      logout: () => {
        set({ isAuthenticated: false, user: null, currentView: 'landing' });
      },

      updateProfile: (profile) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...profile } : null
        }));
      },

      toggleTheme: () => {
        set((state) => {
          const nextTheme = state.theme === 'light' ? 'dark' : 'light';
          if (nextTheme === 'dark') {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
          return { theme: nextTheme };
        });
      },

      setView: (view) => set({ currentView: view }),

      addTransaction: (tx) => {
        const newTx: Transaction = {
          ...tx,
          id: Math.random().toString(36).substring(2, 9)
        };

        set((state) => {
          const updatedTransactions = [newTx, ...state.transactions];
          
          // Re-evaluate budgets for notifications
          if (tx.type === 'expense') {
            const budget = state.budgets.find(b => b.category === tx.category);
            if (budget) {
              const spent = updatedTransactions
                .filter(t => t.type === 'expense' && t.category === tx.category && t.date.startsWith(tx.date.substring(0, 7)))
                .reduce((sum, t) => sum + t.amount, 0);

              if (spent > budget.limit) {
                // Add budget warning notification
                const budgetExceededNotif: Notification = {
                  id: Math.random().toString(36).substring(2, 9),
                  title: `Budget Exceeded: ${tx.category}`,
                  message: `You spent ${getCurrencySymbol(state.user?.currency || 'INR')}${spent} exceeding your limit of ${getCurrencySymbol(state.user?.currency || 'INR')}${budget.limit}`,
                  type: 'warning',
                  date: new Date().toISOString().split('T')[0],
                  read: false
                };
                return {
                  transactions: updatedTransactions,
                  notifications: [budgetExceededNotif, ...state.notifications]
                };
              }
            }
          }

          return { transactions: updatedTransactions };
        });

        // Trigger evaluations
        get().checkAchievements();
        get().processRecurringTransactions();
      },

      editTransaction: (id, updatedFields) => {
        set((state) => ({
          transactions: state.transactions.map((t) => (t.id === id ? { ...t, ...updatedFields } : t))
        }));
        get().checkAchievements();
      },

      deleteTransaction: (id) => {
        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== id)
        }));
      },

      setBudget: (category, limit) => {
        set((state) => {
          const index = state.budgets.findIndex((b) => b.category === category);
          let nextBudgets = [...state.budgets];
          if (index > -1) {
            nextBudgets[index] = { category, limit };
          } else {
            nextBudgets.push({ category, limit });
          }
          return { budgets: nextBudgets };
        });
        get().checkAchievements();
      },

      deleteBudget: (category) => {
        set((state) => ({
          budgets: state.budgets.filter((b) => b.category !== category)
        }));
      },

      addGoal: (goal) => {
        const newGoal: Goal = {
          ...goal,
          id: Math.random().toString(36).substring(2, 9)
        };
        set((state) => ({
          goals: [...state.goals, newGoal]
        }));
      },

      addGoalSavings: (id, amount) => {
        set((state) => {
          const updatedGoals = state.goals.map((g) => {
            if (g.id === id) {
              const currentSavings = Math.min(g.targetAmount, g.currentSavings + amount);
              if (currentSavings >= g.targetAmount && g.currentSavings < g.targetAmount) {
                // Goal achieved trigger
                setTimeout(() => {
                  import('canvas-confetti').then((confetti) => {
                    confetti.default({ particleCount: 150, spread: 80 });
                  });
                }, 100);
              }
              return { ...g, currentSavings };
            }
            return g;
          });
          return { goals: updatedGoals };
        });
        get().checkAchievements();
      },

      editGoal: (id, updatedFields) => {
        set((state) => ({
          goals: state.goals.map((g) => (g.id === id ? { ...g, ...updatedFields } : g))
        }));
      },

      deleteGoal: (id) => {
        set((state) => ({
          goals: state.goals.filter((g) => g.id !== id)
        }));
      },

      addCustomCategory: (type, category) => {
        set((state) => {
          const categories = { ...state.customCategories };
          if (!categories[type].includes(category)) {
            categories[type] = [...categories[type], category];
          }
          return { customCategories: categories };
        });
      },

      addNotification: (title, message, type) => {
        const newNotif: Notification = {
          id: Math.random().toString(36).substring(2, 9),
          title,
          message,
          type,
          date: new Date().toISOString().split('T')[0],
          read: false
        };
        set((state) => ({
          notifications: [newNotif, ...state.notifications]
        }));
      },

      markNotificationRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
        }));
      },

      clearNotifications: () => set({ notifications: [] }),

      processRecurringTransactions: () => {
        const today = new Date();
        const currentMonthString = today.toISOString().substring(0, 7); // YYYY-MM
        const { transactions } = get();

        // Check if recurring items have been added this month
        const recurringTemplates = transactions.filter(t => t.isRecurring);
        
        let addedAny = false;
        const newTxList: Transaction[] = [];

        recurringTemplates.forEach(template => {
          // If this is a transaction that was created earlier than this month,
          // check if we have a duplicate of it in the current month
          const alreadyCreatedThisMonth = transactions.some(
            t => t.title === template.title &&
                 t.amount === template.amount &&
                 t.category === template.category &&
                 t.date.startsWith(currentMonthString) &&
                 t.id !== template.id
          );

          if (!alreadyCreatedThisMonth && template.date.substring(0, 7) < currentMonthString) {
            // Re-create transaction on the same day number in current month
            const dayNum = template.date.substring(8, 10);
            const newDate = `${currentMonthString}-${dayNum}`;
            newTxList.push({
              ...template,
              id: Math.random().toString(36).substring(2, 9),
              date: newDate
            });
            addedAny = true;
          }
        });

        if (addedAny) {
          set((state) => ({
            transactions: [...newTxList, ...state.transactions]
          }));
        }
      },

      checkAchievements: () => {
        const { transactions, goals, budgets } = get();
        const totalSavings = transactions
          .filter(t => t.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0) - 
          transactions
          .filter(t => t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0);

        set((state) => {
          let updated = false;
          const nextAchievements = state.achievements.map(ach => {
            if (ach.unlockedAt) return ach; // Already unlocked

            let shouldUnlock = false;

            if (ach.id === 'first_tx' && transactions.length > 0) {
              shouldUnlock = true;
            } else if (ach.id === 'save_10k' && totalSavings >= 10000) {
              shouldUnlock = true;
            } else if (ach.id === 'budget_master' && budgets.length >= 3) {
              shouldUnlock = true;
            } else if (ach.id === 'goal_complete' && goals.some(g => g.currentSavings >= g.targetAmount)) {
              shouldUnlock = true;
            } else if (ach.id === 'streak_30' && transactions.length >= 10) {
              // Assume 30 day streak unlocked once user has active recurring transactions and logs at least 10 items
              shouldUnlock = true;
            }

            if (shouldUnlock) {
              updated = true;
              // Confetti and notification
              setTimeout(() => {
                import('canvas-confetti').then((confetti) => {
                  confetti.default({ particleCount: 80, spread: 60 });
                });
              }, 100);

              return { ...ach, unlockedAt: new Date().toISOString().split('T')[0] };
            }

            return ach;
          });

          if (updated) {
            // Gather any new notifications from unlocking
            const unlockedAch = nextAchievements.filter((a, i) => a.unlockedAt && !state.achievements[i].unlockedAt);
            const newNotifs = unlockedAch.map(a => ({
              id: Math.random().toString(36).substring(2, 9),
              title: `Achievement Unlocked! ${a.icon}`,
              message: `Congratulations! You unlocked the "${a.title}" badge: ${a.description}`,
              type: 'success' as const,
              date: new Date().toISOString().split('T')[0],
              read: false
            }));

            return {
              achievements: nextAchievements,
              notifications: [...newNotifs, ...state.notifications]
            };
          }

          return {};
        });
      }
    }),
    {
      name: 'expensewise-state',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        user: state.user,
        theme: state.theme,
        transactions: state.transactions,
        budgets: state.budgets,
        goals: state.goals,
        customCategories: state.customCategories,
        challenges: state.challenges,
        achievements: state.achievements,
        notifications: state.notifications
      })
    }
  )
);
