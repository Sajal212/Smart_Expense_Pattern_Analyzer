/**
 * One expense record (a class with private fields, constructor, getters).
 * Implements Comparable so expenses can be sorted by date automatically.
 */
public class Expense implements Comparable<Expense> {

    // HOW THE ID WORKS:
    // 'counter' is static, so there is only ONE copy shared by all Expense objects.
    // Each new expense does:  this.id = counter++;
    //   -> it takes the current counter value as its ID, then counter goes up by 1.
    // 1st expense gets 1, 2nd gets 2, 3rd gets 3 ... IDs are never reused, even after delete.
    private static int counter = 1;

    private final int id;
    private String date;                // yyyy-MM-dd
    private String description;
    private double amount;
    private String category;

    public Expense(String date, String description, double amount, String category) {
        this.id = counter++;
        this.date = date;
        this.description = description;
        this.amount = amount;
        this.category = category;
    }

    public int getId()             { return id; }
    public String getDate()        { return date; }
    public String getDescription() { return description; }
    public double getAmount()      { return amount; }
    public String getCategory()    { return category; }

    // Default sorting = by date (oldest first). If dates are same, by id.
    @Override
    public int compareTo(Expense other) {
        int result = this.date.compareTo(other.date);
        if (result == 0) {
            return Integer.compare(this.id, other.id);
        }
        return result;
    }

    @Override
    public String toString() {
        return String.format("%-4d %-12s %-26s %-15s Rs.%10.2f",
                id, date, description, category, amount);
    }
}

/**
 * Custom (checked) exception.
 * Thrown whenever the user gives a wrong date, empty description or bad amount.
 */
class InvalidExpenseException extends Exception {

    public InvalidExpenseException(String message) {
        super(message);
    }
}

/**
 * Small helper class for dates written as text: yyyy-MM-dd  (example: 2026-11-05)
 * We keep dates as Strings, so we use split(), substring() and Integer.parseInt().
 */
class DateUtil {

    private static final String[] MONTH_NAMES = {
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    };

    // Checks format AND real calendar rules (e.g. 2026-02-30 is invalid)
    public static boolean isValidDate(String date) {
        if (date == null) {
            return false;
        }
        String[] parts = date.trim().split("-");
        if (parts.length != 3) {
            return false;
        }
        // fixed lengths keep date strings sortable: 2026-09-05 < 2026-10-01
        if (parts[0].length() != 4 || parts[1].length() != 2 || parts[2].length() != 2) {
            return false;
        }
        try {
            int year = Integer.parseInt(parts[0]);
            int month = Integer.parseInt(parts[1]);
            int day = Integer.parseInt(parts[2]);

            if (month < 1 || month > 12) {
                return false;
            }
            return day >= 1 && day <= daysInMonth(year, month);
        } catch (NumberFormatException e) {
            return false;       // letters instead of numbers
        }
    }

    private static int daysInMonth(int year, int month) {
        switch (month) {
            case 2:
                boolean leap = (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0);
                return leap ? 29 : 28;
            case 4: case 6: case 9: case 11:
                return 30;
            default:
                return 31;
        }
    }
// comment
    // "2026-11-05"  ->  "2026-11"
    public static String getYearMonth(String date) {
        return date.substring(0, 7);
    }

    // "2026-11"  ->  "November 2026"
    public static String monthLabel(String yearMonth) {
        String[] parts = yearMonth.split("-");
        int monthNumber = Integer.parseInt(parts[1]);
        return MONTH_NAMES[monthNumber - 1] + " " + parts[0];
    }
}
