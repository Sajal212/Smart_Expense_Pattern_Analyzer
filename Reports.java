import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.Map;
import java.util.TreeMap;

/**
 * Abstract class = a half-finished blueprint.
 * Every report has a title and a header, but each report
 * must write its OWN generate() method.
 */
abstract class Report {

    protected String title;

    public Report(String title) {
        this.title = title;
    }

    // child classes MUST implement this
    public abstract void generate(ExpenseManager manager);

    protected void printHeader() {
        StringBuilder line = new StringBuilder();
        for (int i = 0; i < 60; i++) {
            line.append("=");
        }
        System.out.println();
        System.out.println(line);
        System.out.println("  " + title.toUpperCase());
        System.out.println(line);
    }
}

/** Report 1: how much money went to each category (highest spending first). */
class CategoryReport extends Report {

    public CategoryReport() {
        super("Category-wise Spending");
    }

    @Override
    public void generate(ExpenseManager manager) {
        printHeader();
        TreeMap<String, Double> totals = manager.categoryTotals();

        if (totals.isEmpty()) {
            System.out.println("  No expenses yet.");
            return;
        }

        // put map entries in a list so we can sort them by amount
        ArrayList<Map.Entry<String, Double>> entries = new ArrayList<>(totals.entrySet());
        Collections.sort(entries, new Comparator<Map.Entry<String, Double>>() {
            @Override
            public int compare(Map.Entry<String, Double> a, Map.Entry<String, Double> b) {
                return Double.compare(b.getValue(), a.getValue());
            }
        });

        double grandTotal = manager.getTotal();
        System.out.printf("  %-15s %12s %8s   %s%n", "Category", "Total", "Share", "Chart");

        for (Map.Entry<String, Double> entry : entries) {
            double percent = entry.getValue() * 100 / grandTotal;

            StringBuilder bar = new StringBuilder();          // builds the text bar
            for (int i = 0; i < (int) (percent / 4); i++) {
                bar.append("#");
            }
            System.out.printf("  %-15s Rs.%9.2f %7.1f%%   %s%n",
                    entry.getKey(), entry.getValue(), percent, bar);
        }
        System.out.printf("  %-15s Rs.%9.2f%n", "TOTAL", grandTotal);
    }
}

/** Report 2: one summary block for every month. */
class MonthlyReport extends Report {

    public MonthlyReport() {
        super("Monthly Spending Summary");
    }

    @Override
    public void generate(ExpenseManager manager) {
        printHeader();
        TreeMap<String, ArrayList<Expense>> months = manager.groupByMonth();

        if (months.isEmpty()) {
            System.out.println("  No expenses yet.");
            return;
        }

        for (Map.Entry<String, ArrayList<Expense>> month : months.entrySet()) {
            ArrayList<Expense> list = month.getValue();

            double total = 0;
            Expense biggest = list.get(0);
            for (Expense e : list) {
                total += e.getAmount();
                if (e.getAmount() > biggest.getAmount()) {
                    biggest = e;
                }
            }
            double average = total / list.size();

            System.out.println();
            System.out.println("  >> " + DateUtil.monthLabel(month.getKey()));
            System.out.printf("     Total spent      : Rs.%.2f%n", total);
            System.out.printf("     No. of expenses  : %d%n", list.size());
            System.out.printf("     Average expense  : Rs.%.2f%n", average);
            System.out.printf("     Biggest expense  : %s (Rs.%.2f)%n",
                    biggest.getDescription(), biggest.getAmount());
        }
    }
}
