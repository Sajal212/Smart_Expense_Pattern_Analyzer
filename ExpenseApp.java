import java.util.ArrayList;
import java.util.Scanner;

/**
 * Smart Expense Pattern Analyzer  -  main class (console menu).
 */
public class ExpenseApp {

    private static Scanner sc = new Scanner(System.in);
    private static ExpenseManager manager = new ExpenseManager(new KeywordCategorizer());

    public static void main(String[] args) {
        System.out.println("=== SMART EXPENSE PATTERN ANALYZER ===");

        boolean running = true;
        while (running) {
            showMenu();
            int choice = readChoice();

            switch (choice) {
                case 1: addExpenseFlow();                               break;
                case 2: printList("All expenses (sorted by date)", manager.sortedByDate());      break;
                case 3: printList("All expenses (highest amount first)", manager.sortedByAmount()); break;
                case 4: new CategoryReport().generate(manager);         break;
                case 5: showHighestLowest();                            break;
                case 6: new MonthlyReport().generate(manager);          break;
                case 7: deleteFlow();                                   break;
                case 8: loadSampleData();                               break;
                case 9: threadDemo();                                   break;
                case 0: running = false;                                break;
                default: System.out.println("Please choose a number from the menu.");
            }
        }
        System.out.println("Thank you! Goodbye.");
    }

    private static void showMenu() {
        System.out.println();
        System.out.println("---------------- MENU ----------------");
        System.out.println(" 1. Add expense");
        System.out.println(" 2. View expenses sorted by DATE");
        System.out.println(" 3. View expenses sorted by AMOUNT");
        System.out.println(" 4. Category-wise spending");
        System.out.println(" 5. Highest & lowest expense");
        System.out.println(" 6. Monthly summary");
        System.out.println(" 7. Delete an expense");
        System.out.println(" 8. Load sample data");
        System.out.println(" 9. Multithreading demo");
        System.out.println(" 0. Exit");
        System.out.print("Enter choice: ");
    }

    // Input validation: never crash on wrong input
    private static int readChoice() {
        String line = sc.nextLine().trim();
        try {
            return Integer.parseInt(line);
        } catch (NumberFormatException e) {
            return -1;
        }
    }

    private static void addExpenseFlow() {
        System.out.print("Date (yyyy-MM-dd): ");
        String date = sc.nextLine();
        System.out.print("Description (e.g. pizza, uber, netflix): ");
        String description = sc.nextLine();
        System.out.print("Amount (Rs.): ");
        String amountText = sc.nextLine();

        try {
            double amount = Double.parseDouble(amountText.trim());    // may throw NumberFormatException
            manager.addExpense(date, description, amount);            // may throw InvalidExpenseException
            System.out.println("Expense saved!");
        } catch (NumberFormatException | InvalidExpenseException e) {   // multi-catch
            System.out.println("Could not save: " + friendlyMessage(e));
        } finally {
            System.out.println("(Total records now: " + manager.size() + ")");
        }
    }

    private static String friendlyMessage(Exception e) {
        if (e instanceof NumberFormatException) {
            return "Amount must be a number like 250 or 99.50";
        }
        return e.getMessage();
    }

    private static void printList(String title, ArrayList<Expense> list) {
        System.out.println();
        System.out.println("--- " + title + " ---");
        if (list.isEmpty()) {
            System.out.println("No expenses yet. Add some or load sample data.");
            return;
        }
        System.out.printf("%-4s %-12s %-26s %-15s %s%n", "ID", "Date", "Description", "Category", "Amount");
        for (Expense e : list) {
            System.out.println(e);
        }
        System.out.printf("Total: Rs.%.2f%n", manager.getTotal());
    }

    private static void showHighestLowest() {
        Expense high = manager.getHighest();
        Expense low = manager.getLowest();
        if (high == null) {
            System.out.println("No expenses yet.");
            return;
        }
        System.out.println();
        System.out.println("Highest expense:");
        System.out.println("  " + high);
        System.out.println("Lowest expense:");
        System.out.println("  " + low);
    }

    private static void deleteFlow() {
        System.out.print("Enter ID of expense to delete: ");
        try {
            int id = Integer.parseInt(sc.nextLine().trim());
            if (manager.deleteById(id)) {
                System.out.println("Deleted expense " + id);
            } else {
                System.out.println("No expense found with ID " + id);
            }
        } catch (NumberFormatException e) {
            System.out.println("ID must be a whole number.");
        }
    }

    // Two threads add expenses to the same manager at the same time
    private static void threadDemo() {
        int before = manager.size();
        Thread t1 = new Thread(new BulkAddTask(manager, 5), "Thread-A");
        Thread t2 = new Thread(new BulkAddTask(manager, 5), "Thread-B");

        System.out.println("Starting 2 threads, each adds 5 expenses...");
        t1.start();
        t2.start();

        try {
            t1.join();      // wait until t1 finishes
            t2.join();      // wait until t2 finishes
        } catch (InterruptedException e) {
            System.out.println("Main thread interrupted.");
        }
        int after = manager.size();
        System.out.println("Records before: " + before + ", after: " + after
                + " (expected " + (before + 10) + ")");
    }

    private static void loadSampleData() {
        String[][] data = {
            {"2026-09-03", "Breakfast at canteen", "60"},
            {"2026-09-07", "Bus pass recharge", "450"},
            {"2026-09-15", "Java book", "520"},
            {"2026-09-21", "Pizza with friends", "380"},
            {"2026-10-02", "Electricity bill", "1250"},
            {"2026-10-05", "Uber to railway station", "210"},
            {"2026-10-09", "Netflix subscription", "199"},
            {"2026-10-14", "Jeans from mall", "1799"},
            {"2026-10-20", "Medicine", "340"},
            {"2026-10-28", "Lunch", "120"},
            {"2026-11-01", "Wifi recharge", "699"},
            {"2026-11-04", "Coffee", "90"},
            {"2026-11-08", "Movie tickets", "500"},
            {"2026-11-12", "Gym fees", "1500"},
            {"2026-11-16", "Gift for friend", "300"},
            {"2026-11-19", "Petrol", "800"}
        };
        int added = 0;
        for (String[] row : data) {
            try {
                manager.addExpense(row[0], row[1], Double.parseDouble(row[2]));
                added++;
            } catch (InvalidExpenseException e) {
                System.out.println("Skipped: " + e.getMessage());
            }
        }
        System.out.println(added + " sample expenses loaded.");
    }
}

/**
 * Used in the multithreading demo. Each thread runs this task and
 * adds several expenses to the SAME ExpenseManager at the same time.
 * Because addExpense() is synchronized, no record is lost.
 */
class BulkAddTask implements Runnable {

    private ExpenseManager manager;
    private int count;

    public BulkAddTask(ExpenseManager manager, int count) {
        this.manager = manager;
        this.count = count;
    }

    @Override
    public void run() {
        String name = Thread.currentThread().getName();
        for (int i = 1; i <= count; i++) {
            try {
                manager.addExpense("2026-11-10", "Snack " + name + "-" + i, 20 + i);
                System.out.println("  [" + name + "] added expense #" + i);
                Thread.sleep(50);                 // small pause so threads interleave
            } catch (InvalidExpenseException e) {
                System.out.println("  [" + name + "] error: " + e.getMessage());
            } catch (InterruptedException e) {
                System.out.println("  [" + name + "] was interrupted");
                return;
            }
        }
    }
}
