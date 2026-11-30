import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.Iterator;
import java.util.TreeMap;

/**
 * The "brain" of the project: stores expenses and does all the calculations.
 * ArrayList -> keeps records in the order they were added.
 * TreeMap   -> keeps totals sorted by key (category name / month).
 */
public class ExpenseManager {

    private ArrayList<Expense> expenses = new ArrayList<>();
    private Categorizer categorizer;

    public ExpenseManager(Categorizer categorizer) {
        this.categorizer = categorizer;
    }

    // ---------- 1. Accept expenses ----------
    // synchronized -> only ONE thread can add at a time (no race condition)
    public synchronized void addExpense(String date, String description, double amount)
            throws InvalidExpenseException {

        if (!DateUtil.isValidDate(date)) {
            throw new InvalidExpenseException("Date must be a real date in yyyy-MM-dd format.");
        }
        if (description == null || description.trim().isEmpty()) {
            throw new InvalidExpenseException("Description cannot be empty.");
        }
        if (amount <= 0) {
            throw new InvalidExpenseException("Amount must be greater than 0.");
        }

        // 2. Categorize using the predefined rules (polymorphism: any Categorizer works)
        String category = categorizer.categorize(description);
        expenses.add(new Expense(date.trim(), description.trim(), amount, category));
    }

    public synchronized int size() {
        return expenses.size();
    }

    public synchronized boolean isEmpty() {
        return expenses.isEmpty();
    }

    // returns a copy so outside code cannot damage our list
    public synchronized ArrayList<Expense> getAll() {
        return new ArrayList<>(expenses);
    }

    public synchronized double getTotal() {
        double total = 0;
        for (Expense e : expenses) {
            total += e.getAmount();
        }
        return total;
    }

    // ---------- 3. Category-wise spending ----------
    public synchronized TreeMap<String, Double> categoryTotals() {
        TreeMap<String, Double> totals = new TreeMap<>();
        for (Expense e : expenses) {
            Double old = totals.get(e.getCategory());          // Double = wrapper class
            if (old == null) {
                totals.put(e.getCategory(), e.getAmount());    // auto-boxing
            } else {
                totals.put(e.getCategory(), old + e.getAmount());
            }
        }
        return totals;
    }

    // ---------- 4. Highest and lowest ----------
    public synchronized Expense getHighest() {
        if (expenses.isEmpty()) {
            return null;
        }
        Expense highest = expenses.get(0);
        for (Expense e : expenses) {
            if (e.getAmount() > highest.getAmount()) {
                highest = e;
            }
        }
        return highest;
    }

    public synchronized Expense getLowest() {
        if (expenses.isEmpty()) {
            return null;
        }
        Expense lowest = expenses.get(0);
        for (Expense e : expenses) {
            if (e.getAmount() < lowest.getAmount()) {
                lowest = e;
            }
        }
        return lowest;
    }

    // ---------- 5. Sorting ----------
    // By date: uses compareTo() written inside Expense (Comparable)
    public synchronized ArrayList<Expense> sortedByDate() {
        ArrayList<Expense> copy = new ArrayList<>(expenses);
        Collections.sort(copy);
        return copy;
    }

    // By amount (biggest first): uses a separate Comparator
    public synchronized ArrayList<Expense> sortedByAmount() {
        ArrayList<Expense> copy = new ArrayList<>(expenses);
        Collections.sort(copy, new Comparator<Expense>() {
            @Override
            public int compare(Expense a, Expense b) {
                return Double.compare(b.getAmount(), a.getAmount());
            }
        });
        return copy;
    }

    // ---------- 6. Monthly summary data ----------
    // "2026-11" -> list of all expenses of that month
    public synchronized TreeMap<String, ArrayList<Expense>> groupByMonth() {
        TreeMap<String, ArrayList<Expense>> months = new TreeMap<>();
        for (Expense e : expenses) {
            String month = DateUtil.getYearMonth(e.getDate());
            if (!months.containsKey(month)) {
                months.put(month, new ArrayList<Expense>());
            }
            months.get(month).add(e);
        }
        return months;
    }

    // ---------- Delete using Iterator (safe way to remove while looping) ----------
    public synchronized boolean deleteById(int id) {
        Iterator<Expense> it = expenses.iterator();
        while (it.hasNext()) {
            if (it.next().getId() == id) {
                it.remove();
                return true;
            }
        }
        return false;
    }
}
