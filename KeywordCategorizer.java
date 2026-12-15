import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Interface = a rule book. Any class that "implements Categorizer"
 * must say how it finds the category of an expense.
 */
interface Categorizer {

    String categorize(String description);
}
<<<<<<< HEAD

=======
<<<<<<< HEAD

=======
//
>>>>>>> c033a7177c3955b9fea863d36fbdb28db5478574
>>>>>>> 7cae99a04d247f606b9a5227f22ad62eb9e15855
/**
 * Predefined rules: if the description contains a keyword,
 * the expense goes to that category.   e.g. "pizza night" -> Food
 */
public class KeywordCategorizer implements Categorizer {

    // LinkedHashMap keeps the order in which we added the categories
    private LinkedHashMap<String, String[]> rules = new LinkedHashMap<>();

    public KeywordCategorizer() {
        rules.put("Food",          new String[]{"pizza", "burger", "lunch", "dinner", "breakfast", "snack", "tea", "coffee", "grocery", "restaurant", "canteen"});
        rules.put("Travel",        new String[]{"bus", "auto", "uber", "ola", "petrol", "diesel", "train", "metro", "taxi", "flight"});
        rules.put("Shopping",      new String[]{"shirt", "shoes", "jeans", "amazon", "flipkart", "mall", "clothes", "bag"});
        rules.put("Bills",         new String[]{"electricity", "recharge", "wifi", "internet", "rent", "water bill", "mobile"});
        rules.put("Entertainment", new String[]{"movie", "netflix", "game", "concert", "party", "spotify"});
        rules.put("Health",        new String[]{"medicine", "doctor", "hospital", "gym", "pharmacy"});
        rules.put("Education",     new String[]{"book", "course", "fees", "stationery", "notes", "exam", "printout"});
    }

    @Override
    public String categorize(String description) {
        String text = description.toLowerCase().trim();

        for (Map.Entry<String, String[]> rule : rules.entrySet()) {
            for (String keyword : rule.getValue()) {
                if (text.contains(keyword)) {
                    return rule.getKey();
                }
            }
        }
        return "Others";        // no rule matched
    }
}
